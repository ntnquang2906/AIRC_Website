"use client";

import PageHeader from "@/components/ui/page-header";
import SectionHeading from "@/components/ui/section-heading";
import ProductCard from "@/components/cards/product-card";
import { useContent } from "@/context/content-context";
import { useLanguage } from "@/context/language-context";
import { productsPageTranslations } from "@/data/translations/products";
import { homeTranslations } from "@/data/translations/home";

export default function ProductsPage() {
    const { language } = useLanguage();
    const { products } = useContent();
    const t = productsPageTranslations[language];
    const homeT = homeTranslations[language].products;
    const productList = products[language];

    return (
        <div className="bg-white">

            <PageHeader title={t.pageTitle} description={t.pageDescription} />

            <section className="bg-white">
                <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20">

                    <SectionHeading
                        title={t.sectionTitle}
                        subtitle={t.sectionSubtitle}
                    />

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
                                        cta={homeT.viewDetails}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-14 hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                        {productList.map((product, index) => (
                            <ProductCard
                                index={index}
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

        </div>
    );
}