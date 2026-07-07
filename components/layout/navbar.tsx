"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/context/language-context";
import { navbarTranslations } from "@/data/translations/navbar";

export default function Navbar() {
    const pathname = usePathname();
    const { language, setLanguage } = useLanguage();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const currentNavItems = navbarTranslations[language];

    const handleLanguageChange = (lang: "en" | "vi") => {
        setLanguage(lang);
        setIsMenuOpen(false);
    };

    const handleCloseMenu = () => {
        setIsMenuOpen(false);
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between">

                    {/* Logo */}
                    <Link
                        href="/"
                        className="flex items-center gap-2"
                        onClick={handleCloseMenu}
                    >
                        <Image
                            src="/images/logo.png"
                            alt="AIRC Logo"
                            width={50}
                            height={50}
                            className="object-contain"
                        />
                    </Link>

                    {/* Menu Desktop */}
                    <nav className="hidden md:flex items-center gap-6">
                        {currentNavItems.map((item) => {
                            const isActive = pathname === item.href;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`text-sm font-medium transition relative ${isActive
                                        ? "text-red-700"
                                        : "text-gray-600 hover:text-red-700"
                                        }`}
                                >
                                    {item.label}

                                    {/* underline active */}
                                    {isActive && (
                                        <span className="absolute left-0 -bottom-1 h-[2px] w-full bg-red-700"></span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right side */}
                    <div className="flex items-center gap-3">

                        {/* Language switch */}
                        <div className="hidden sm:flex items-center gap-1 text-sm">
                            <button
                                onClick={() => handleLanguageChange("en")}
                                className={`px-2 py-1 ${language === "en"
                                    ? "text-red-700 font-semibold"
                                    : "text-gray-500 hover:text-red-700"
                                    }`}
                            >
                                EN
                            </button>
                            <span className="text-gray-300">|</span>
                            <button
                                onClick={() => handleLanguageChange("vi")}
                                className={`px-2 py-1 ${language === "vi"
                                    ? "text-red-700 font-semibold"
                                    : "text-gray-500 hover:text-red-700"
                                    }`}
                            >
                                VI
                            </button>
                        </div>

                        {/* Mobile button */}
                        <button
                            onClick={() => setIsMenuOpen((prev) => !prev)}
                            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-gray-200"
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
                    <div className="md:hidden border-t border-gray-200 py-3 space-y-2">
                        {currentNavItems.map((item) => {
                            const isActive = pathname === item.href;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={handleCloseMenu}
                                    className={`block px-3 py-2 text-sm ${isActive
                                        ? "text-red-700 font-semibold"
                                        : "text-gray-600 hover:text-red-700"
                                        }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </header>
    );
}