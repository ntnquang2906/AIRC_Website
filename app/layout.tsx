import "./globals.css";
import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { LanguageProvider } from "@/context/language-context";
import { ContentProvider } from "@/context/content-context";
import { getSiteContent } from "@/lib/content/store";
import ScrollProgress from "@/components/ui/scroll-progress";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-be-vietnam-pro",
});

export const metadata: Metadata = {
  title: {
    default: "AIRC – Trung tâm Nghiên cứu tiên tiến quốc tế về Trí tuệ nhân tạo ứng dụng",
    template: "%s | AIRC",
  },
  description:
    "AIRC – Trung tâm Nghiên cứu tiên tiến quốc tế về Trí tuệ nhân tạo ứng dụng: nghiên cứu, phát triển sản phẩm và hợp tác trong lĩnh vực AI.",
  openGraph: {
    title: "AIRC – Artificial Intelligence Research Center",
    description:
      "Nghiên cứu, phát triển sản phẩm và hợp tác trong lĩnh vực trí tuệ nhân tạo.",
    images: ["/images/lab_pic.jpg"],
    type: "website",
  },
};

// Đọc nội dung mới nhất ở mỗi request để bài admin vừa đăng hiện ngay.
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = await getSiteContent();

  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="bg-white text-gray-800 antialiased">
        <LanguageProvider>
          <ContentProvider value={content}>
            <ScrollProgress />
            <div className="flex min-h-screen flex-col">
              <Navbar />

              <main className="w-full flex-1">{children}</main>

              <Footer />
            </div>
          </ContentProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
