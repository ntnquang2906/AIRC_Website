import Reveal from "@/components/ui/reveal";
import TiltCard from "@/components/ui/tilt-card";
import Link from "next/link";
import Image from "next/image";

type ProductCardProps = {
    index?: number;
    slug: string;
    title: string;
    description: string;
    image: string;
    cta: string;
};

export default function ProductCard({
    index = 0,
    slug,
    title,
    description,
    image,
    cta,
}: ProductCardProps) {
    return (
        <Reveal variant="flip" delay={(index % 4) * 90} className="h-full">
        <Link href={`/products/${slug}`} className="group block h-full">
            <TiltCard>
            <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:border-red-300 hover:shadow-2xl hover:shadow-red-900/15">

                <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-50">
                    <Image
                        src={image}
                        alt={title}
                        fill
                        className="object-cover transition duration-300 group-hover:scale-105"
                    />
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">

                    <h3 className="text-left text-lg font-semibold text-gray-900 sm:text-xl line-clamp-2">
                        {title}
                    </h3>

                    <p className="mt-3 flex-1 text-left text-sm leading-6 text-gray-600 sm:mt-4 sm:text-base sm:leading-7 line-clamp-3">
                        {description}
                    </p>

                    <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-red-700 transition-all duration-300 group-hover:gap-2">
                        {cta} →
                    </div>

                </div>
            </div>
            </TiltCard>
        </Link>
        </Reveal>
    );
}