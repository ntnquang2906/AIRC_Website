"use client";

import SectionHeading from "@/components/ui/section-heading";
import ProductCard from "@/components/cards/product-card";
import { products } from "@/data/products";
import { useLanguage } from "@/context/language-context";
import { productsPageTranslations } from "@/data/translations/products";
import { homeTranslations } from "@/data/translations/home";

export default function ProductsPage() {
    const { language } = useLanguage();
    const t = productsPageTranslations[language];
    const homeT = homeTranslations[language].products;
    const productList = products[language];

    return (
        <main className="min-h-screen bg-white">

            <section className="bg-red-50">
                <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-20">
                    <h1 className="text-3xl font-semibold text-gray-950 sm:text-4xl md:text-5xl lg:text-6xl">
                        {t.pageTitle}
                    </h1>
                    <p className="mx-auto mt-4 max-w-3xl text-base leading-7 text-gray-600 sm:mt-6 sm:text-lg sm:leading-8">
                        {t.pageDescription}
                    </p>
                </div>
            </section>

            <section className="bg-white">
                <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">

                    <SectionHeading
                        title={t.sectionTitle}
                        subtitle={t.sectionSubtitle}
                    />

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
                                        cta={homeT.viewDetails}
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
                                cta={homeT.viewDetails}
                            />
                        ))}
                    </div>

                </div>
            </section>

        </main>
    );
}