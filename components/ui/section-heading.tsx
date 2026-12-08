import Reveal from "@/components/ui/reveal";

type SectionHeadingProps = {
    title: string;
    subtitle?: string;
    centered?: boolean;
};

export default function SectionHeading({
    title,
    subtitle,
    centered = true,
}: SectionHeadingProps) {
    return (
        <Reveal className={centered ? "text-center" : "text-left"}>
            <span
                className={`block h-1 w-12 rounded-full bg-red-700 ${centered ? "mx-auto" : ""}`}
            />
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-gray-950 md:text-4xl">
                {title}
            </h2>

            {subtitle ? (
                <p
                    className={`mt-4 max-w-2xl text-base leading-7 text-gray-600 md:text-lg ${centered ? "mx-auto" : ""}`}
                >
                    {subtitle}
                </p>
            ) : null}
        </Reveal>
    );
}
