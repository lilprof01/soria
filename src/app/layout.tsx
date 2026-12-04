import type { Metadata, Viewport } from "next";
import { Italiana, Jost } from "next/font/google";
import { Providers } from "@/components/providers";
import { business } from "@/content/site";
import "./globals.css";

const italiana = Italiana({ variable: "--font-italiana", subsets: ["latin"], weight: "400" });
const jost = Jost({ variable: "--font-jost", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://soria.com.ng"),
  title: {
    default: `${business.name} | Lashes, Brows, Nails & Hair in Sango Ota`,
    template: `%s | ${business.name}`,
  },
  description: business.description,
  openGraph: {
    title: business.name,
    description: business.description,
    locale: "en_NG",
    type: "website",
    images: ["/images/stock/hero-a.jpg"],
  },
};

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
