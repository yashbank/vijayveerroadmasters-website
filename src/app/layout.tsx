import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/content/site";
import "./globals.css";

const archivo = localFont({
  src: "../fonts/archivo.woff2",
  variable: "--font-archivo",
  weight: "600 700",
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
});

const instrument = localFont({
  src: "../fonts/instrument-sans.woff2",
  variable: "--font-instrument",
  weight: "400 700",
});

const live = process.env.VERCEL_ENV === "production";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "./" },
  openGraph: { type: "website", locale: "en_GB", siteName: site.name, url: "/" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  // Development and staging links stay out of Google.
  robots: live ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#09182b", colorScheme: "dark" };

// Runs before the first paint, so the page never jumps from the still layout to
// the moving one. The moving layout needs WebGL 2 and no wish for less motion or data.
const chooseLayout = `(function(){try{var m=matchMedia('(prefers-reduced-motion: reduce)').matches,c=navigator.connection;if(!m&&!(c&&c.saveData)&&'WebGL2RenderingContext' in window&&'DecompressionStream' in window)document.documentElement.classList.add('live')}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${archivo.variable} ${instrument.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: chooseLayout }} />
        {children}
      </body>
    </html>
  );
}
