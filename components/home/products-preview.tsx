"use client";

import Link from "next/link";
import SectionHeading from "@/components/ui/section-heading";
import ProductCard from "@/components/cards/product-card";
import { useContent } from "@/context/content-context";
import { useLanguage } from "@/context/language-context";
import { homeTranslations } from "@/data/translations/home";
import { PIN_LIMITS } from "@/lib/content/types";

export default function ProductsPreview() {
    const { language } = useLanguage();
    const { products } = useContent();
    const t = homeTranslations[language].products;
    // Trang chủ: 4 sản phẩm tiêu biểu trên một hàng (không gồm Invoice LLM). Trang Sản phẩm hiện đầy đủ.
    // Chỉ các bài được ghim ở trang quản trị (đã sắp xếp mới nhất trước).
    const productList = products[language].filter((item) => item.pinned).slice(0, PIN_LIMITS.products);

    return (
        <section className="bg-white">
            <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20">

                <SectionHeading title={t.title} subtitle={t.subtitle} />

                <div className="mt-12 md:hidden">
                    <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {productList.map((product, index) => (
                            <div
                                key={product.id}
                                className="w-[85%] sm:w-[70%] shrink-0 snap-center"
                            >
                                <ProductCard
                                    index={index}
                                    slug={product.slug}
                                    title={product.title}
                                    description={product.description}
                                    image={product.image}
                                    cta={t.viewDetails}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-14 hidden md:grid md:grid-cols-2 xl:grid-cols-4 gap-6">
                    {productList.map((product, index) => (
                        <ProductCard
                            index={index}
                            key={product.id}
                            slug={product.slug}
                            title={product.title}
                            description={product.description}
                            image={product.image}
                            cta={t.viewDetails}
                        />
                    ))}
                </div>

                <div className="mt-12 text-center">
                    <Link
                        href="/products"
                        className="inline-flex items-center gap-2 rounded-full border border-red-200 px-6 py-2.5 text-sm font-semibold text-red-700 transition hover:border-red-700 hover:bg-red-700 hover:text-white"
                    >
                        {t.viewMore} →
                    </Link>
                </div>
            </div>
        </section>
    );
}