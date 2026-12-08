// Liên kết thêm của bài (vd. video YouTube, bài báo, trang sự kiện).
export type ExtraLink = { label?: string; url: string };

/** Số liên kết tối đa của một bài. */
export const LINKS_MAX = 20;

/** Mã video nếu là link YouTube (youtube.com/watch?v=, youtu.be/, /shorts/, /live/, /embed/), ngược lại undefined. */
export function youtubeId(url: string): string | undefined {
    let u: URL;
    try {
        u = new URL(url);
    } catch {
        return undefined;
    }
    const host = u.hostname.replace(/^(www|m|music)\./, "");
    let id: string | null | undefined;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
        const [, kind, value] = u.pathname.split("/");
        id = kind === "watch" ? u.searchParams.get("v") : ["shorts", "live", "embed"].includes(kind) ? value : undefined;
    }
    return id && /^[\w-]{11}$/.test(id) ? id : undefined;
}

/** Hiện trong ô nhập của admin: mỗi dòng "Tên | URL" hoặc chỉ "URL". */
export function linksToText(links?: ExtraLink[]): string {
    return (links ?? []).map((l) => (l.label ? `${l.label} | ${l.url}` : l.url)).join("\n");
}
