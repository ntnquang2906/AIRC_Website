"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/context/language-context";
import { navbarTranslations } from "@/data/translations/navbar";
import { languageLabels, navbarOrgName } from "@/data/translations/common";
import { useTr, useTranslating } from "@/lib/i18n/use-tr";
import { scrollTopIfSamePage } from "@/lib/scroll";
import LanguageSelect from "./language-select";

export default function Navbar() {
    const pathname = usePathname();
    const { locale } = useLanguage();
    const tr = useTr();
    const translating = useTranslating();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const currentNavItems = tr(navbarTranslations);

    // Trang quản trị có giao diện riêng.
    if (pathname.startsWith("/admin")) return null;

    // Trang chi tiết (vd. /products/abc) vẫn đánh dấu mục cha trên menu.
    const isItemActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

    const handleCloseMenu = () => {
        setIsMenuOpen(false);
    };

    return (
        <header className={`sticky top-0 z-50 w-full border-b bg-white/90 backdrop-blur-md transition-shadow duration-300 ${scrolled ? "border-transparent shadow-lg shadow-red-950/5" : "border-gray-200"}`}>
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
                <div className="flex h-[72px] items-center justify-between gap-4">

                    {/* Logo */}
                    <Link
                        href="/"
                        className="flex min-w-0 items-center gap-3"
                        onClick={(e) => {
                            handleCloseMenu();
                            scrollTopIfSamePage(pathname, "/")(e);
                        }}
                    >
                        <Image
                            src="/images/logo.png"
                            alt="AIRC Logo"
                            width={48}
                            height={48}
                            className="shrink-0 object-contain"
                            priority
                        />
                        <span className="flex min-w-0 flex-col leading-tight">
                            <span className="text-lg font-bold tracking-wide text-red-800">
                                AIRC
                            </span>
                            <span className="mt-0.5 block border-l-2 border-red-700/70 pl-2 text-[11px] leading-[1.35] text-gray-500">
                                {tr(navbarOrgName).map((line) => (
                                    <span key={line} className="block min-[400px]:whitespace-nowrap">
                                        {line}
                                    </span>
                                ))}
                            </span>
                        </span>
                    </Link>

                    {/* Menu Desktop */}
                    <nav className="hidden lg:flex items-center gap-4 xl:gap-6">
                        {currentNavItems.map((item) => {
                            const isActive = isItemActive(item.href);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={scrollTopIfSamePage(pathname, item.href)}
                                    className={`group relative py-1 text-sm font-medium transition ${isActive
                                        ? "text-red-700"
                                        : "text-gray-600 hover:text-red-700"
                                        }`}
                                >
                                    {item.label}

                                    {/* gạch chân: hiện cố định khi đang ở trang đó, chạy ra khi rê chuột */}
                                    <span
                                        className={`absolute -bottom-0.5 left-0 h-[2px] w-full origin-left rounded-full bg-red-700 transition-transform duration-300 ${isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                                    />
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right side */}
                    <div className="flex items-center gap-3">

                        {/* Language switch */}
                        <LanguageSelect className="hidden sm:inline-flex" />

                        {/* Mobile button */}
                        <button
                            onClick={() => setIsMenuOpen((prev) => !prev)}
                            aria-label="Menu" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-gray-200"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5 text-gray-700"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                {isMenuOpen ? (
                                    <path d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile menu */}
                {isMenuOpen && (
                    <div className="lg:hidden border-t border-gray-200 py-3 space-y-1">
                        {currentNavItems.map((item) => {
                            const isActive = isItemActive(item.href);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={(e) => {
                                        handleCloseMenu();
                                        scrollTopIfSamePage(pathname, item.href)(e);
                                    }}
                                    className={`block px-3 py-2 text-sm ${isActive
                                        ? "text-red-700 font-semibold"
                                        : "text-gray-600 hover:text-red-700"
                                        }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}

                        <div className="border-t border-gray-100 px-1 pt-3 sm:hidden">
                            <LanguageSelect onChange={handleCloseMenu} />
                        </div>
                    </div>
                )}
            </div>

            {/* Ngôn ngữ dịch máy: báo cho người xem biết, và báo khi đang dịch phần còn thiếu */}
            {locale !== "vi" && locale !== "en" && (
                <div className="border-t border-gray-100 bg-red-50/70 py-1 text-center text-xs text-red-800">
                    {translating > 0 ? tr(languageLabels).translating : tr(languageLabels).machine}
                </div>
            )}
        </header>
    );
}