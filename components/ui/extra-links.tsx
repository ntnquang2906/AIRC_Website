"use client";

import { useLanguage } from "@/context/language-context";
import { youtubeId, type ExtraLink } from "@/lib/content/links";

const labels = {
    en: { title: "Related links", video: "Video" },
    vi: { title: "Liên kết thêm", video: "Video" },
};

// Liên kết thêm ở trang chi tiết: link YouTube hiện thành video nhúng, link khác thành danh sách.
export default function ExtraLinks({ links }: { links: ExtraLink[] }) {
    const { language } = useLanguage();
    const t = labels[language];
    const videos = links.flatMap((link) => {
        const id = youtubeId(link.url);
        return id ? [{ ...link, id }] : [];
    });
    const others = links.filter((link) => !youtubeId(link.url));

    return (
        <div className="mt-12 border-t border-gray-100 pt-10">
            <h2 className="text-2xl font-semibold text-gray-950 sm:text-3xl">{t.title}</h2>

            {videos.length > 0 && (
                <div className="mt-6 space-y-6">
                    {videos.map((video, i) => (
                        <figure key={`${video.id}-${i}`}>
                            <div className="relative aspect-video overflow-hidden rounded-2xl bg-gray-900 shadow-lg">
                                <iframe
                                    src={`https://www.youtube-nocookie.com/embed/${video.id}`}
                                    title={video.label || `${t.video} ${i + 1}`}
                                    loading="lazy"
                                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    allowFullScreen
                                    className="absolute inset-0 h-full w-full"
                                />
                            </div>
                            <figcaption className="mt-2 text-sm text-gray-600">
                                <a href={video.url} target="_blank" rel="noopener noreferrer" className="hover:text-red-700 hover:underline">
                                    {video.label || "YouTube"} ↗
                                </a>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            )}

            {others.length > 0 && (
                <ul className="mt-6 space-y-2">
                    {others.map((link, i) => (
                        <li key={`${link.url}-${i}`}>
                            <a
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex items-center gap-3 rounded-xl border border-red-100 bg-red-50/50 px-4 py-3 text-gray-800 transition hover:border-red-300 hover:bg-red-50"
                            >
                                <span className="min-w-0 flex-1 truncate">{link.label || link.url}</span>
                                <span className="shrink-0 text-red-700 transition group-hover:translate-x-0.5">↗</span>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
