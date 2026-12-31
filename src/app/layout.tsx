import type { Metadata } from "next";
import { Inter, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { PrimeNowProvider } from "@/context/PrimeNowContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700", "800"],
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  variable: "--font-bangla",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Prime NOW — আজ কত? | Interactive Digital Banking Demo",
  description:
    "The question every student asks. The bank that answers it. Interactive concept prototype for Bangladeshi Gen Z mobile-only banking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${hindSiliguri.variable} dark`} suppressHydrationWarning>
      <body className="font-sans min-h-screen">
        <PrimeNowProvider>{children}</PrimeNowProvider>
      </body>
    </html>
  );
}
