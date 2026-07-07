import "./globals.css";
import { LanguageProvider } from "@/context/language-context";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

export const metadata = {
  title: "AIRC Website",
  description: "Artificial Intelligence Research Center",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-800 antialiased">
        <LanguageProvider>
          <div className="flex min-h-screen flex-col">

            <Navbar />

            <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              {children}
            </main>

            <Footer />

          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}