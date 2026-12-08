import Reveal from "@/components/ui/reveal";
import TiltCard from "@/components/ui/tilt-card";
import Image from "next/image";
import Link from "next/link";

type PartnerCardProps = {
    index?: number;
    slug?: string;
    name: string;
    description: string;
    logo?: string;
};

export default function PartnerCard({
    index = 0,
    slug,
    name,
    description,
    logo,
}: PartnerCardProps) {
    const cardContent = (
        <TiltCard>
        <div className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 text-center shadow-sm transition duration-300 hover:border-red-300 hover:shadow-2xl hover:shadow-red-900/15 sm:p-6 lg:p-8">
            {logo ? (
                <div className="relative mx-auto h-16 w-28 sm:h-20 sm:w-32">
                    <Image src={logo} alt={name} fill sizes="128px" className="object-contain" />
                </div>
            ) : (
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-xl text-red-700 sm:h-16 sm:w-16 sm:text-2xl">
                    ◆
                </div>
            )}

            <h3 className="mt-4 text-lg font-medium text-gray-950 sm:mt-5 sm:text-xl lg:mt-6 lg:text-2xl">
                {name}
            </h3>

            <p className="mt-3 flex-1 text-sm leading-6 text-gray-600 sm:mt-4 sm:text-base sm:leading-7 lg:mt-5 lg:text-lg lg:leading-8">
                {description}
            </p>
        </div>
        </TiltCard>
    );

    if (slug) {
        return (
            <Reveal variant="flip" delay={(index % 4) * 90} className="h-full">
            <Link href={`/cooperation/${slug}`} className="block h-full">
                {cardContent}
            </Link>
            </Reveal>
        );
    }

    return (
        <Reveal variant="flip" delay={(index % 4) * 90} className="h-full">
            <div className="h-full">{cardContent}</div>
        </Reveal>
    );
}