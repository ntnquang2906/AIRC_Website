"use client";

// Bản dịch máy phía trình duyệt: hỏi máy chủ theo mã băm từng đoạn chữ, nhớ kết quả
// (cả trong localStorage để lần sau hiện ngay), và hỏi lại các đoạn máy chủ đang dịch.
import type { MachineLocale } from "./locales";

const POLL_MS = 4000;
/** Hỏi lại tối đa bấy nhiêu lần cho một đợt chữ đang dịch (~20 phút). */
const MAX_POLLS = 300;
const STORAGE_PREFIX = "airc-i18n:";

const caches = new Map<MachineLocale, Map<string, string>>();
const queues = new Map<MachineLocale, Set<string>>();
const waiting = new Map<MachineLocale, Set<string>>();
const listeners = new Set<() => void>();
let version = 0;

function notify() {
    version++;
    listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export const getVersion = () => version;

function cacheOf(locale: MachineLocale): Map<string, string> {
    let cache = caches.get(locale);
    if (!cache) {
        cache = new Map();
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_PREFIX + locale) ?? "{}") as Record<string, string>;
            for (const [h, t] of Object.entries(saved)) if (typeof t === "string") cache.set(h, t);
        } catch {
            // không đọc được localStorage: bắt đầu trống
        }
        caches.set(locale, cache);
    }
    return cache;
}

export function lookup(locale: MachineLocale, hash: string): string | undefined {
    return cacheOf(locale).get(hash);
}

/** Số đoạn chữ trên trang đang chờ máy chủ dịch. */
export function waitingCount(locale: MachineLocale): number {
    return waiting.get(locale)?.size ?? 0;
}

const setOf = (map: Map<MachineLocale, Set<string>>, locale: MachineLocale) => {
    let set = map.get(locale);
    if (!set) map.set(locale, (set = new Set()));
    return set;
};

let flushTimer: ReturnType<typeof setTimeout> | null = null;

/** Xin bản dịch cho các đoạn chữ (gom lại rồi gửi một lần). */
export function request(locale: MachineLocale, hashes: Iterable<string>) {
    const queue = setOf(queues, locale);
    const cache = cacheOf(locale);
    const wait = setOf(waiting, locale);
    for (const h of hashes) if (!cache.has(h) && !wait.has(h)) queue.add(h);
    if (queue.size && !flushTimer) flushTimer = setTimeout(flush, 30);
}

async function flush() {
    flushTimer = null;
    for (const [locale, queue] of queues) {
        if (!queue.size) continue;
        const hashes = [...queue];
        queue.clear();
        hashes.forEach((h) => setOf(waiting, locale).add(h));
        void fetchHashes(locale, hashes);
    }
}

async function fetchHashes(locale: MachineLocale, hashes: string[], attempt = 0) {
    const wait = setOf(waiting, locale);
    let pending: string[] = [];
    try {
        const res = await fetch("/api/i18n", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ locale, hashes }),
        });
        if (res.ok) {
            const data = (await res.json()) as { done: Record<string, string>; pending: string[] };
            const cache = cacheOf(locale);
            for (const [h, t] of Object.entries(data.done)) cache.set(h, t);
            pending = data.pending;
            save(locale);
        }
    } catch {
        // mất mạng: bỏ qua, giữ chữ gốc
    }
    const stillPending = new Set(pending);
    hashes.forEach((h) => !stillPending.has(h) && wait.delete(h));
    notify();

    // Máy chủ đang dịch: hỏi lại sau ít giây.
    if (pending.length && attempt < MAX_POLLS) {
        setTimeout(() => void fetchHashes(locale, pending, attempt + 1), POLL_MS);
    } else {
        pending.forEach((h) => wait.delete(h));
        if (pending.length) notify();
    }
}

const saveTimers = new Map<MachineLocale, ReturnType<typeof setTimeout>>();

function save(locale: MachineLocale) {
    clearTimeout(saveTimers.get(locale));
    saveTimers.set(
        locale,
        setTimeout(() => {
            try {
                localStorage.setItem(STORAGE_PREFIX + locale, JSON.stringify(Object.fromEntries(cacheOf(locale))));
            } catch {
                // hết chỗ / bị chặn: chỉ mất phần nhớ giữa các lần xem
            }
        }, 500),
    );
}
