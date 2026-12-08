import Image from "next/image";
import CardShell from "./card-shell";

type ActivityCardProps = {
    index?: number;
    slug?: string;
    title: string;
    description: string;
    image?: string;
};

export default function ActivityCard({ index, slug, title, description, image }: ActivityCardProps) {
    return (
        <CardShell href={slug && `/activities/${slug}`} index={index}>
            {image && (
                <div className="relative h-40 w-full overflow-hidden sm:h-44 md:h-48">
                    <Image
                        src={image}
                        alt={title}
                        fill
                        sizes="(min-width: 1280px) 290px, 100vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                    />
                </div>
            )}

            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="line-clamp-2 text-base font-semibold text-gray-950 sm:text-lg md:text-xl">{title}</h3>

                <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-600 sm:mt-3 md:text-base">{description}</p>
            </div>
        </CardShell>
    );
}
