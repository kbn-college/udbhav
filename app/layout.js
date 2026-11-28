import "./globals.css";

export const metadata = {
  title: "UDBHAV 2027 — National Level Student Fest | KBN College",
  description:
    "UDBHAV 2027 at KBN College, 7 & 8 January 2027. Hackathon, Prabandh, Rasayam, Electronics, Fine Arts & more.",
  icons: { icon: "/attachments/udbhav_img/LOGO.webp" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Archivo+Black&family=Inter:wght@300;400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
