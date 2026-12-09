"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/language-context";
import { footerTranslations } from "@/data/translations/footer";
import { FaFacebook, FaYoutube } from "react-icons/fa";
import { scrollToCenter, scrollTopIfSamePage } from "@/lib/scroll";

export default function Footer() {
    const { language } = useLanguage();
    const t = footerTranslations[language];
    const pathname = usePathname();

    // Sứ mệnh / Tầm nhìn: cuộn tới tiêu đề và đặt nó ở giữa màn hình.
    // Khi ở trang khác, trang giới thiệu tự cuộn theo #hash sau khi tải.
    const goToAboutSection = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
        if (pathname !== "/about") return;
        e.preventDefault();
        window.history.replaceState(null, "", `/about#${id}`);
        scrollToCenter(id);
    };

    // Trang quản trị có giao diện riêng.
    if (pathname.startsWith("/admin")) return null;

    return (
        <footer className="bg-red-900 text-white">
            <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">

                {/* 3 COLUMNS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">

                    {/* COLUMN 1: LOGO + DESCRIPTION */}
                    <div className="flex flex-col items-start w-full max-w-sm">

                        {/* Logo FULL WIDTH */}
                        <div className="bg-white p-2 rounded-md border border-gray-200 w-full">
                            <Image
                                src="/images/logo_1.png"
                                alt="AIRC Logo"
                                width={800}
                                height={400}
                                className="w-full h-auto object-contain scale-105"
                            />
                        </div>

                        <p className="mt-4 text-sm leading-7 text-red-100">
                            {t.brandDescription}
                        </p>
                    </div>

                    {/* COLUMN 2: ABOUT + EXPLORE */}
                    <div className="flex flex-col gap-8">
                        <div>
                            <h4 className="text-base font-semibold">
                                {t.aboutTitle}
                            </h4>
                            <div className="mt-4 space-y-2 text-sm text-red-100">
                                <Link href="/about#mission" scroll={false} onClick={goToAboutSection("mission")} className="block hover:text-white">
                                    {t.mission}
                                </Link>
                                <Link href="/about#vision" scroll={false} onClick={goToAboutSection("vision")} className="block hover:text-white">
                                    {t.vision}
                                </Link>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-base font-semibold">
                                {t.exploreTitle}
                            </h4>
                            <div className="mt-4 space-y-2 text-sm text-red-100">
                                <Link href="/products" onClick={scrollTopIfSamePage(pathname, "/products")} className="block hover:text-white">
                                    {t.products}
                                </Link>
                                <Link href="/research" onClick={scrollTopIfSamePage(pathname, "/research")} className="block hover:text-white">
                                    {t.research}
                                </Link>
                                <Link href="/activities" onClick={scrollTopIfSamePage(pathname, "/activities")} className="block hover:text-white">
                                    {t.activities}
                                </Link>
                                <Link href="/cooperation" onClick={scrollTopIfSamePage(pathname, "/cooperation")} className="block hover:text-white">
                                    {t.cooperation}
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* COLUMN 3: CONTACT */}
                    <div className="flex flex-col">
                        <h4 className="text-base font-semibold">
                            {t.contactTitle}
                        </h4>

                        <div className="mt-4 space-y-2 text-sm text-red-100 leading-7">
                            <p>{t.email}</p>
                            <p>{t.phone}</p>

                            <div className="pt-2">
                                <p className="font-medium text-white">
                                    {t.workingHoursTitle}
                                </p>
                                <p>{t.workingHours}</p>
                            </div>

                            <div className="pt-2">
                                <p>{t.addressLine1}</p>
                                <p>{t.addressLine2}</p>
                            </div>

                            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-3">
                                <a
                                    href="https://www.facebook.com/profile.php?id=61563435713112"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 hover:text-white"
                                >
                                    <FaFacebook />
                                    <span>Facebook</span>
                                </a>
                                <a
                                    href="https://www.youtube.com/@v-seminar9631"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 hover:text-white"
                                >
                                    <FaYoutube />
                                    <span>YouTube</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* COPYRIGHT */}
            <div className="border-t border-red-800">
                <div className="mx-auto max-w-[1200px] px-4 py-5 text-center text-xs text-red-100 sm:px-6 sm:text-sm">
                    {t.copyright}
                </div>
            </div>
        </footer>
    );
}