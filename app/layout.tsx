import type { Metadata, Viewport } from "next";
import { Archivo, DM_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

// Display, headings and labels.
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

// Body text and leads.
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

// Wordmark and labels (eyebrows, buttons, small meta text).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

const title = "Sudeep Bijapur — Software Engineer";
// Copied word for word from the summary on the resume.
const description =
  "Software Engineer with hands-on experience designing, developing, and deploying production applications across backend and fullstack environments.";

// Icons come from app/favicon.ico, app/icon.svg and app/apple-icon.png (file conventions).
// Add metadataBase once the site has its own domain, before adding social preview images.
export const metadata: Metadata = {
  title,
  description,
  applicationName: "Sudeep Bijapur",
  authors: [{ name: "Sudeep Bijapur", url: "https://github.com/Sudeepbijapur" }],
  openGraph: { type: "website", title, description, siteName: "Sudeep Bijapur", locale: "en_US" },
  twitter: { card: "summary", title, description },
};

export const viewport: Viewport = {
  themeColor: "#f7f7f5",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${dmSans.variable} ${archivo.variable}`}
    >
      <body className="min-h-dvh bg-paper text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:font-display focus:text-label focus:uppercase focus:text-white"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
