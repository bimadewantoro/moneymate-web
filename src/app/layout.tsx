import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import "./globals.css";
import { Providers } from "@/components/providers";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "MoneyMate — Master your money, mate",
    template: "%s · MoneyMate",
  },
  description: "Track your money, build better habits, and keep your goals in sight.",

  manifest: "/site.webmanifest",
  icons: {
    icon: "/moneymate-logo.png",
    shortcut: "/moneymate-logo.png",
    apple: "/moneymate-logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#faf7f1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${bricolage.variable} ${jakarta.variable} ${geistMono.variable} antialiased`}
      >
        <NextTopLoader
          color="#244fbd"
          height={2}
          showSpinner={false}
          shadow="none"
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
