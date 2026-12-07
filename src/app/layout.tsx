import type { Metadata, Viewport } from "next";
import { Italiana, Jost } from "next/font/google";
import { Providers } from "@/components/providers";
import { metaDescription } from "@/content/copy";
import { getOpeningHours, getServiceRows, getSettings } from "@/server/content";
import "./globals.css";

const italiana = Italiana({ variable: "--font-italiana", subsets: ["latin"], weight: "400" });
const jost = Jost({ variable: "--font-jost", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const [{ business }, services, openingHours] = await Promise.all([
    getSettings(),
    getServiceRows(),
    getOpeningHours(),
  ]);
  return {
    metadataBase: new URL(business.url),
    title: {
      default: `${business.name} | Lash Extensions, Brows, Nails & Hair in Sango Ota`,
      template: `%s | ${business.name}`,
    },
    description: metaDescription(services, openingHours),
    applicationName: business.name,
    keywords: [
      "lash extensions Sango Ota",
      "lash tech Sango Ota",
      "lash tech Ota",
      "brows Sango Ota",
      "microblading Ota",
      "ombré brows Ogun State",
      "nails Sango Ota",
      "pedicure Ota",
      "beauty studio Sango Ota",
      "beauty training Ogun State",
    ],
    alternates: { canonical: "/" },
    openGraph: {
      title: `${business.name} | Lash extensions & brows in Sango Ota`,
      description: business.description,
      url: "/",
      siteName: business.name,
      locale: "en_NG",
      type: "website",
    },
    twitter: { card: "summary_large_image" },
    category: "beauty",
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f4f9" },
    { media: "(prefers-color-scheme: dark)", color: "#110c15" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${italiana.variable} ${jost.variable} antialiased`}
    >
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
