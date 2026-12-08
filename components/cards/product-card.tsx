import Image from "next/image";
import CardShell from "./card-shell";

type ProductCardProps = {
    index?: number;
    slug?: string;
    title: string;
    description: string;
    image: string;
    cta: string;
};

export default function ProductCard({ index, slug, title, description, image, cta }: ProductCardProps) {
    return (
        <CardShell href={slug && `/products/${slug}`} index={index}>
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-50">
                <Image
                    src={image}
                    alt={title}
                    fill
                    sizes="(min-width: 1280px) 290px, (min-width: 768px) 50vw, 85vw"
                    className="object-cover transition duration-300 group-hover:scale-105"
                />
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="line-clamp-2 text-lg font-semibold text-gray-900 sm:text-xl">{title}</h3>

                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-gray-600 sm:mt-4 sm:text-base sm:leading-7">
                    {description}
                </p>

                <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-red-700 transition-all duration-300 group-hover:gap-2">
                    {cta} →
                </div>
            </div>
        </CardShell>
    );
}
