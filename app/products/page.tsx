"use client";

import PageHeader from "@/components/ui/page-header";
import SectionHeading from "@/components/ui/section-heading";
import YearGroupedList from "@/components/ui/year-grouped-list";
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

    return (
        <div className="bg-white">
            <PageHeader title={t.pageTitle} description={t.pageDescription} />

            <section className="bg-white">
                <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 md:py-20">
                    <SectionHeading title={t.sectionTitle} subtitle={t.sectionSubtitle} />

                    <div className="mt-12 md:mt-14">
                        <YearGroupedList
                            items={products[language]}
                            gridClassName="sm:grid-cols-2 lg:grid-cols-3"
                            renderItem={(product, index) => (
                                <ProductCard
                                    index={index}
                                    slug={product.slug}
                                    title={product.title}
                                    description={product.description}
                                    image={product.image}
                                    cta={homeT.viewDetails}
                                />
                            )}
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}
