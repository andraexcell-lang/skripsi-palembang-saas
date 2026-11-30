import type { Metadata } from "next";
import Script from "next/script";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SkripsiPlg — Independent Research & Consulting",
  description:
    "Alat bantu penulisan ilmiah yang menyusun naskah dari data dan pustaka milikmu sendiri. Setiap angka bisa dilacak, setiap sitasi bisa dibuka.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${plusJakarta.variable} ${fraunces.variable} antialiased`}>
        <Script id="sp-tema" strategy="beforeInteractive">
          {`(function(){try{var t=localStorage.getItem("sp-tema");if(t==="gelap"||(t!=="terang"&&window.matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}})()`}
        </Script>
        {children}
      </body>
    </html>
  );
}
