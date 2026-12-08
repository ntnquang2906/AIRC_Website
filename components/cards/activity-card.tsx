import Reveal from "@/components/ui/reveal";
import TiltCard from "@/components/ui/tilt-card";
import Image from "next/image";
import Link from "next/link";

type ActivityCardProps = {
    index?: number;
    slug?: string;
    title: string;
    description: string;
    image?: string;
};

export default function ActivityCard({
    index = 0,
    slug,
    title,
    description,
    image,
}: ActivityCardProps) {
    const cardContent = (
        <TiltCard>
        <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:border-red-300 hover:shadow-2xl hover:shadow-red-900/15">

            {/* IMAGE */}
            {image && (
                <div className="relative h-40 w-full overflow-hidden sm:h-44 md:h-48">
                    <Image
                        src={image}
                        alt={title}
                        fill
                        className="object-cover transition duration-300 group-hover:scale-105"
                    />
                </div>
            )}

            {/* CONTENT */}
            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="text-base font-semibold text-gray-950 line-clamp-2 sm:text-lg md:text-xl">
                    {title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600 line-clamp-3 sm:mt-3 md:text-base">
                    {description}
                </p>
            </div>
        </div>
        </TiltCard>
    );

    if (slug) {
        return (
            <Reveal variant="flip" delay={(index % 4) * 90} className="h-full">
            <Link href={`/activities/${slug}`} className="group block h-full">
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