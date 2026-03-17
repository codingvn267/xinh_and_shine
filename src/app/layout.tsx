import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import { LangProvider } from "@/components/LangProvider";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  weight: ["400", "500", "700", "800"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-be-vietnam-pro",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://xinhandshine.com"),
  title: {
    default: "Xinh & Shine Hair Lab | Hair & Makeup",
    template: "%s | Xinh & Shine Hair Lab",
  },
  description: "Xinh & Shine Hair Lab - Bright trendy hair salon and makeup services in New Hope, Minnesota.",
  keywords: ["hair salon", "makeup", "beauty", "New Hope", "Minnesota", "bridal makeup", "hair coloring", "Vietnamese hair salon"],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Xinh & Shine Hair Lab | Hair & Makeup",
    description: "Premium hair salon & makeup studio in New Hope, Minnesota.",
    type: "website",
    locale: "en_US",
    alternateLocale: "vi_VN",
    url: "https://xinhandshine.com",
    siteName: "Xinh & Shine Hair Lab",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={beVietnamPro.variable}>
        <ClerkProvider>
          <ConvexClientProvider>
            <LangProvider>
              {children}
            </LangProvider>
          </ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
