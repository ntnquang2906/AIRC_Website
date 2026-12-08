import Link from "next/link";
import Reveal from "@/components/ui/reveal";
import TiltCard from "@/components/ui/tilt-card";

type CardShellProps = {
    /** Link tới trang chi tiết; bỏ trống thì thẻ không bấm được (vd. xem trước ở trang admin) */
    href?: string;
    /** Thứ tự trong lưới, để các thẻ cùng hàng hiện lần lượt */
    index?: number;
    className?: string;
    children: React.ReactNode;
};

// Lớp vỏ chung của mọi thẻ: hiện dần khi cuộn, nghiêng 3D khi rê chuột, viền + bóng nổi bật.
export default function CardShell({ href, index = 0, className = "", children }: CardShellProps) {
    const card = (
        <TiltCard>
            <div
                className={`flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:border-red-300 hover:shadow-2xl hover:shadow-red-900/15 ${className}`}
            >
                {children}
            </div>
        </TiltCard>
    );

    return (
        <Reveal variant="flip" delay={(index % 4) * 90} className="h-full">
            {href ? (
                <Link href={href} className="group block h-full">
                    {card}
                </Link>
            ) : (
                <div className="group h-full">{card}</div>
            )}
        </Reveal>
    );
}
