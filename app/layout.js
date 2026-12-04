import localFont from "next/font/local";
import "./globals.css";

// Fonts are bundled with the site (app/fonts) and served from the same domain:
// no request to Google and no render-blocking stylesheet. Only Space Mono (top bar) is preloaded,
// so the fonts do not compete with the hero image on slow phones.
const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
  preload: false,
});
const archivo = localFont({
  src: "./fonts/archivo-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-archivo",
  display: "swap",
  preload: false,
});
const archivoBlack = localFont({
  src: "./fonts/archivo-black-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-archivo-black",
  display: "swap",
  preload: false,
});
const spaceMono = localFont({
  src: [
    { path: "./fonts/space-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/space-mono-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-space-mono",
  display: "swap",
});

const SITE_URL = "https://udbhav.kbncollege.ac.in";
const TITLE = "UDBHAV 2027 | National Level Student Fest at KBN College, Vijayawada";
const DESCRIPTION =
  "UDBHAV 2027 at KBN College, Vijayawada, on 7 & 8 January 2027. National level student fest with hackathon, " +
  "Prabandh, Rasayan, Syntron, Synapse, Pragna, Kala and Yukthi events. Register now.";
const OG_IMAGE = "/attachments/udbhav_img/udbhav-logo-1600.webp";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | UDBHAV 2027",
  },
  description: DESCRIPTION,
  keywords: [
    "UDBHAV 2027",
    "UDBHAV KBN College",
    "KBN College Vijayawada",
    "KBN College fest",
    "national level student fest",
    "college fest Andhra Pradesh",
    "technical fest 2027",
    "hackathon Vijayawada",
    "science expo",
    "robotics competition",
    "debating and quiz competition",
    "dance and singing competition",
    "college fest January 2027",
  ],
  authors: [{ name: "KBN College", url: SITE_URL }],
  creator: "KBN College",
  publisher: "KBN College",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
    siteName: "UDBHAV 2027",
    locale: "en_IN",
    type: "website",
    images: [{ url: OG_IMAGE, width: 1600, alt: "UDBHAV 2027 National Level Student Fest logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export const viewport = {
  themeColor: "#06060a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en-IN"
      className={`${inter.variable} ${archivo.variable} ${archivoBlack.variable} ${spaceMono.variable}`}
    >
      <body>
        {children}
      </body>
    </html>
  );
}
