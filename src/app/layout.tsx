import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Creator Credit Score | Institutional Intelligence Terminal",
  description: "The first transparent, defensible scoring engine for the creator economy. Instantly audit any creator's truth with high-confidence intelligence.",
  openGraph: {
    title: "Creator Credit Score | Institutional Intelligence Terminal",
    description: "The credit bureau for creators. Instantly audit any creator's truth.",
    url: "https://creatorcreditscore.ai",
    siteName: "Creator Credit Score",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Creator Credit Score Intelligence Terminal",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Creator Credit Score | Institutional Intelligence Terminal",
    description: "The credit bureau for creators. Instantly audit any creator's truth.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}

