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

export const metadata = {
  title: "UDBHAV 2027 — National Level Student Fest | KBN College",
  description:
    "UDBHAV 2027 at KBN College, 7 & 8 January 2027. Hackathon, Prabandh, Rasayam, Electronics, Fine Arts & more.",
};

export const viewport = {
  themeColor: "#06060a",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${archivo.variable} ${archivoBlack.variable} ${spaceMono.variable}`}
    >
      <body>
        {children}
      </body>
    </html>
  );
}
