// Chỉ chạy phía server: dịch chữ của website sang các ngôn ngữ dịch máy bằng Claude
// và lưu bản dịch vào storage/translations/<mã ngôn ngữ>.json.
// Mỗi đoạn chữ chỉ dịch một lần cho mỗi ngôn ngữ; sửa bài thì chỉ đoạn chữ đã đổi được dịch lại.
import Anthropic from "@anthropic-ai/sdk";
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

import { STORAGE_DIR, getSiteContent } from "@/lib/content/store";
import type { SiteContent } from "@/lib/content/types";
import * as about from "@/data/translations/about";
import * as activities from "@/data/translations/activities";
import * as common from "@/data/translations/common";
import * as contact from "@/data/translations/contact";
import * as cooperation from "@/data/translations/cooperation";
import * as footer from "@/data/translations/footer";
import * as home from "@/data/translations/home";
import * as navbar from "@/data/translations/navbar";
import * as products from "@/data/translations/products";
import * as research from "@/data/translations/research";
import { MACHINE_LOCALES, localeInfo, type MachineLocale } from "../locales";
import { collectText, hashText } from "../text";

const MODEL = "claude-opus-5-5";
const DIR = path.join(STORAGE_DIR, "translations");
/** Số lượt gọi Claude chạy cùng lúc. */
const CONCURRENCY = 3;
/** Kích thước một lượt dịch (tổng số ký tự / số đoạn chữ). */
const BATCH_CHARS = 4000;
const BATCH_MAX = 60;
/** Gọi Claude lỗi (hết tiền, sai key...) thì tạm dừng một lúc rồi mới thử lại. */
const ERROR_PAUSE_MS = 60_000;

export function translationEnabled(): boolean {
    return Boolean(process.env.ANTHROPIC_API_KEY);
}

// ---------- trạng thái dùng chung ----------
// Next.js có thể nạp module này nhiều lần (lúc khởi động, trong API, sau khi admin lưu bài);
// để trạng thái trên globalThis cho mọi bản dùng chung một hàng đợi và một bộ nhớ đệm,
// tránh dịch trùng và ghi đè file của nhau.

type Job = { locale: MachineLocale; hashes: string[]; texts: string[] };

type State = {
    uiStrings: Set<string> | null;
    registryFor: { content: SiteContent; map: Map<string, string> } | null;
    caches: Map<MachineLocale, Promise<Record<string, string>>>;
    writeChains: Map<MachineLocale, Promise<void>>;
    highQueue: Job[];
    lowQueue: Job[];
    /** "locale:hash" → lượt dịch đang chờ hoặc đang chạy chứa đoạn chữ đó. */
    queued: Map<string, Job>;
    running: number;
    pausedUntil: number;
    client: Anthropic | null;
    warmTimer: ReturnType<typeof setTimeout> | null;
};

const g = globalThis as typeof globalThis & { __aircI18n?: State };
const state: State = (g.__aircI18n ??= {
    uiStrings: null,
    registryFor: null,
    caches: new Map(),
    writeChains: new Map(),
    highQueue: [],
    lowQueue: [],
    queued: new Map(),
    running: 0,
    pausedUntil: 0,
    client: null,
    warmTimer: null,
});

// ---------- danh sách chữ hợp lệ của website (chỉ dịch những chữ này) ----------

const UI_MODULES = [about, activities, common, contact, cooperation, footer, home, navbar, products, research];

function getUiStrings(): Set<string> {
    if (state.uiStrings) return state.uiStrings;
    const set = new Set<string>();
    for (const mod of UI_MODULES) {
        for (const value of Object.values(mod)) {
            if (value && typeof value === "object" && "en" in value) collectText(value.en, set);
        }
    }
    return (state.uiStrings = set);
}

/** Mã băm → đoạn chữ (bản tiếng Anh) của mọi chữ đang có trên website. */
export async function getRegistry(): Promise<Map<string, string>> {
    const content = await getSiteContent();
    if (state.registryFor?.content === content) return state.registryFor.map;
    const set = new Set(getUiStrings());
    for (const section of Object.values(content)) collectText(section.en, set);
    const map = new Map([...set].map((text) => [hashText(text), text]));
    state.registryFor = { content, map };
    return map;
}

// ---------- bản dịch đã lưu ----------

const fileOf = (locale: MachineLocale) => path.join(DIR, `${locale}.json`);

async function readFile(locale: MachineLocale): Promise<Record<string, string>> {
    try {
        return JSON.parse(await fs.readFile(fileOf(locale), "utf8")) as Record<string, string>;
    } catch {
        return {};
    }
}

export function getCache(locale: MachineLocale): Promise<Record<string, string>> {
    let cache = state.caches.get(locale);
    if (!cache) {
        cache = readFile(locale);
        state.caches.set(locale, cache);
    }
    return cache;
}

function saveCache(locale: MachineLocale): Promise<void> {
    const run = async () => {
        const cache = await getCache(locale);
        // Gộp với file hiện có (không bao giờ làm mất bản dịch đã lưu).
        for (const [h, t] of Object.entries(await readFile(locale))) if (cache[h] === undefined) cache[h] = t;
        await fs.mkdir(DIR, { recursive: true });
        const tmp = `${fileOf(locale)}.${crypto.randomUUID()}.tmp`;
        await fs.writeFile(tmp, JSON.stringify(cache), "utf8");
        await fs.rename(tmp, fileOf(locale));
    };
    const result = (state.writeChains.get(locale) ?? Promise.resolve()).then(run, run);
    state.writeChains.set(locale, result.catch(() => undefined));
    return result;
}

// ---------- hàng đợi: người xem đang chờ được ưu tiên hơn dịch sẵn chạy nền ----------

const keyOf = (locale: MachineLocale, hash: string) => `${locale}:${hash}`;

function pump() {
    while (state.running < CONCURRENCY && (state.highQueue.length || state.lowQueue.length)) {
        const job = (state.highQueue.shift() ?? state.lowQueue.shift())!;
        state.running++;
        runJob(job)
            .catch((err) => {
                state.pausedUntil = Date.now() + ERROR_PAUSE_MS;
                console.error(`[i18n] Lỗi khi dịch sang ${job.locale}:`, err instanceof Error ? err.message : err);
            })
            .finally(() => {
                job.hashes.forEach((h) => state.queued.delete(keyOf(job.locale, h)));
                state.running--;
                pump();
            });
    }
}

async function runJob(job: Job) {
    const translated = await translateTexts(job.locale, job.texts);
    const cache = await getCache(job.locale);
    job.hashes.forEach((h, i) => (cache[h] = translated[i]));
    await saveCache(job.locale);
}

/** Đưa các đoạn chữ chưa có bản dịch vào hàng đợi. Đoạn đã chờ ở hàng thấp thì được đẩy lên khi cần gấp. */
export async function ensureTranslated(
    locale: MachineLocale,
    hashes: string[],
    registry: Map<string, string>,
    priority: "high" | "low",
): Promise<void> {
    if (!translationEnabled() || Date.now() < state.pausedUntil) return;
    const cache = await getCache(locale);
    const missing: string[] = [];
    for (const h of hashes) {
        if (cache[h] !== undefined || !registry.has(h)) continue;
        const job = state.queued.get(keyOf(locale, h));
        if (!job) missing.push(h);
        else if (priority === "high") {
            const i = state.lowQueue.indexOf(job);
            if (i >= 0) state.highQueue.push(...state.lowQueue.splice(i, 1));
        }
    }

    const queue = priority === "high" ? state.highQueue : state.lowQueue;
    let batch: Job = { locale, hashes: [], texts: [] };
    let size = 0;
    const flush = () => {
        if (!batch.hashes.length) return;
        queue.push(batch);
        batch.hashes.forEach((h) => state.queued.set(keyOf(locale, h), batch));
        batch = { locale, hashes: [], texts: [] };
        size = 0;
    };
    for (const h of missing) {
        const text = registry.get(h)!;
        if (batch.hashes.length && (size + text.length > BATCH_CHARS || batch.hashes.length >= BATCH_MAX)) flush();
        batch.hashes.push(h);
        batch.texts.push(text);
        size += text.length;
    }
    flush();
    pump();
}

// ---------- gọi Claude ----------

const SCHEMA = {
    type: "object",
    properties: { translations: { type: "array", items: { type: "string" } } },
    required: ["translations"],
    additionalProperties: false,
} as const;

function systemPrompt(locale: MachineLocale): string {
    const language = localeInfo(locale).english;
    return [
        `You translate text for the public website of AIRC, the International Advanced Research Center for Applied Artificial Intelligence, a university AI research center in Hanoi, Vietnam.`,
        `The user message is a JSON object with a "strings" array. Translate every string into ${language} and return them in "translations": exactly one translation per input string, in the same order.`,
        `Most strings are English; a few may be Vietnamese. Translate them all into ${language}.`,
        `Rules:`,
        `- Keep names of people, organizations, universities, products and acronyms (AIRC, VNU, AI, IoT...) in their original form unless ${language} has a well-established form for them.`,
        `- Keep numbers, dates, times, email addresses, phone numbers, URLs and symbols such as ©, →, | and • unchanged.`,
        `- Short strings are usually menu items, buttons or labels: translate them as short, natural interface wording.`,
        `- Use a formal, clear tone suitable for an academic research institution, with standard AI terminology in ${language}.`,
        `- Do not add explanations, notes or quotation marks that are not in the source.`,
    ].join("\n");
}

async function translateTexts(locale: MachineLocale, texts: string[]): Promise<string[]> {
    state.client ??= new Anthropic({ maxRetries: 5 });
    const response = await state.client.beta.messages.create({
        model: MODEL,
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
        system: systemPrompt(locale),
        messages: [{ role: "user", content: JSON.stringify({ strings: texts }) }],
    });

    const u = response.usage;
    console.log(`[i18n] ${locale}: ${texts.length} đoạn, ${u.input_tokens} token vào, ${u.output_tokens} token ra (${response.model})`);

    let translations: unknown;
    if (response.stop_reason !== "refusal" && response.stop_reason !== "max_tokens") {
        const text = response.content.find((b) => b.type === "text");
        try {
            translations = text ? (JSON.parse(text.text) as { translations?: unknown }).translations : undefined;
        } catch {
            translations = undefined;
        }
    }

    const ok =
        Array.isArray(translations) &&
        translations.length === texts.length &&
        translations.every((t) => typeof t === "string" && t.trim());
    if (ok) return translations as string[];

    // Kết quả không khớp: chia đôi rồi dịch lại từng nửa; còn một đoạn mà vẫn lỗi thì báo lỗi.
    if (texts.length === 1) throw new Error(`Không dịch được (stop_reason: ${response.stop_reason})`);
    const mid = Math.ceil(texts.length / 2);
    return [...(await translateTexts(locale, texts.slice(0, mid))), ...(await translateTexts(locale, texts.slice(mid)))];
}

// ---------- dịch sẵn toàn bộ website chạy nền ----------

/** Dịch sẵn mọi chữ còn thiếu cho mọi ngôn ngữ (sau khi khởi động và sau khi admin sửa bài). */
export function scheduleWarm(delayMs: number) {
    if (!translationEnabled() || process.env.I18N_PREWARM === "0") return;
    if (state.warmTimer) clearTimeout(state.warmTimer);
    state.warmTimer = setTimeout(() => {
        state.warmTimer = null;
        void warmAll().catch((err) => console.error("[i18n] Lỗi khi dịch sẵn:", err));
    }, delayMs);
}

async function warmAll() {
    const registry = await getRegistry();
    const hashes = [...registry.keys()];
    for (const locale of MACHINE_LOCALES) await ensureTranslated(locale, hashes, registry, "low");
}
