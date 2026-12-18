import type { Metadata, Viewport } from "next";
import { Inter, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Elevate Academy — Boxing, Kickboxing & Taekwondo in Tirana",
  description:
    "A martial arts gym in Tirana for every age, from 4 years old to adults. Boxing, kickboxing, taekwondo and personal training. First class free.",
};

export const viewport: Viewport = {
  themeColor: "#0B0B0D",
};

// Adds `motion` to <html> before paint when the visitor allows animation,
// so entrance states never flash and reduced-motion users see content at once.
const motionScript = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${syne.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
