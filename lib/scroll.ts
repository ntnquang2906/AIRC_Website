import type { MouseEvent } from "react";

// Cuộn mượt lên đầu trang.
export function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Cuộn mượt sao cho phần tử có id nằm giữa màn hình.
export function scrollToCenter(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
}

// Bấm vào link trỏ tới chính trang đang xem: Next.js sẽ đứng im,
// nên tự cuộn lên đầu trang thay vì điều hướng.
export function scrollTopIfSamePage(pathname: string, href: string) {
    return (e: MouseEvent<HTMLAnchorElement>) => {
        if (pathname !== href) return;
        e.preventDefault();
        scrollToTop();
    };
}
