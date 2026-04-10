import { Cormorant_Garamond, Manrope, Space_Mono } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const manrope = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const spaceMono = Space_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata = {
  title: {
    default: "AMVELT | Venture Studio Prelaunch",
    template: "%s | AMVELT",
  },
  description:
    "AMVELT is a venture studio for founders building from idea to growth. Join the prelaunch waitlist experience.",
  keywords: [
    "AMVELT",
    "venture studio",
    "startup studio",
    "founder waitlist",
    "prelaunch",
    "startup growth",
    "build MVP",
  ],
  openGraph: {
    title: "AMVELT | Venture Studio Prelaunch",
    description:
      "Building a startup, brand, or venture? AMVELT helps founders move from idea to launch and growth.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "AMVELT | Venture Studio Prelaunch",
    description:
      "Join the AMVELT prelaunch experience for founders building serious ventures.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} ${spaceMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
