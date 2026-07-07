"use client";

import Link from "next/link";
import SectionHeading from "@/components/ui/section-heading";
import ProductCard from "@/components/cards/product-card";
import { products } from "@/data/products";
import { useLanguage } from "@/context/language-context";
import { homeTranslations } from "@/data/translations/home";

export default function ProductsPreview() {
    const { language } = useLanguage();
    const t = homeTranslations[language].products;
    const productList = products[language];

    return (
        <section className="bg-white">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">

                <SectionHeading title={t.title} subtitle={t.subtitle} />

                <div className="mt-12 md:hidden">
                    <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {productList.map((product) => (
                            <div
                                key={product.id}
                                className="w-[85%] sm:w-[70%] shrink-0 snap-center"
                            >
                                <ProductCard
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

                <div className="mt-14 hidden md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8 xl:gap-10">
                    {productList.map((product) => (
                        <ProductCard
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
                        className="inline-flex rounded-lg bg-red-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-800 sm:text-base"
                    >
                        {t.viewMore}
                    </Link>
                </div>
            </div>
        </section>
    );
}