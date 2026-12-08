// Phần đầu của các trang con (Giới thiệu, Sản phẩm, Nghiên cứu...): tiêu đề + mô tả
// trên nền lưới phối cảnh 3D (class .page-hero trong globals.css).
export default function PageHeader({ title, description }: { title: string; description: string }) {
    return (
        <section className="page-hero bg-red-50">
            <div className="mx-auto max-w-[1200px] px-4 py-14 text-center sm:px-6 sm:py-16 md:py-20">
                <h1 className="animate-fade-up text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl md:text-5xl">
                    {title}
                </h1>
                <p className="animate-fade-up mx-auto mt-4 max-w-3xl text-base leading-7 text-gray-600 [animation-delay:150ms] sm:mt-6 sm:text-lg sm:leading-8">
                    {description}
                </p>
            </div>
        </section>
    );
}
