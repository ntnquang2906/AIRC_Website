"use client";

import PageHeader from "@/components/ui/page-header";
import PartnerCard from "@/components/cards/partner-card";
import { useContent } from "@/context/content-context";
import { useLanguage } from "@/context/language-context";
import { cooperationPageTranslations } from "@/data/translations/cooperation";

export default function CooperationPage() {
    const { language } = useLanguage();
    const { partners } = useContent();
    const t = cooperationPageTranslations[language];
    const partnerList = partners[language];

    return (
        <div className="bg-white">

            <PageHeader title={t.pageTitle} description={t.pageDescription} />

            <section className="bg-white">
                <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 md:py-20">
                    <div className="xl:hidden">
                        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                            {partnerList.map((partner, index) => (
                                <div
                                    key={partner.id}
                                    className="w-full shrink-0 snap-center"
                                >
                                    <PartnerCard
                                        index={index}
                                        slug={partner.slug}
                                        name={partner.name}
                                        description={partner.description}
                                        logo={partner.logo}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="hidden gap-6 xl:grid xl:grid-cols-4">
                        {partnerList.map((partner, index) => (
                            <PartnerCard
                                index={index}
                                key={partner.id}
                                slug={partner.slug}
                                name={partner.name}
                                description={partner.description}
                                logo={partner.logo}
                            />
                        ))}
                    </div>
                </div>
            </section>

        </div>
    );
}