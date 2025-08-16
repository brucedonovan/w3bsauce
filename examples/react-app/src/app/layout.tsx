'use client';

import localFont from "next/font/local";
import Script from "next/script";
import dynamic from "next/dynamic";
import "./globals.css";

import { W3bExampleComponent } from "../components/W3bExampleComponent";

const ClientW3bProvider = dynamic(
  () => import("@w3bsauce/react").then((m) => m.W3bProvider),
  { ssr: false }
);

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const enableMeticulous =
    process.env.NODE_ENV === "development" ||
    process.env.VERCEL_ENV === "preview";

  return (
    <html lang="en">
      <head>
        {enableMeticulous && (
          <Script
            id="meticulous"
            src="https://snippet.meticulous.ai/v1/meticulous.js"
            data-recording-token="oxBPQSMtkczoYggcUZEKl7BSQH9HL52uazckvmze"
            data-is-production-environment="false"
            strategy="afterInteractive"
          />
        )}
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ClientW3bProvider>
          <div className="h-screen">
            <W3bExampleComponent />
          </div>
          {children}
        </ClientW3bProvider>
      </body>
    </html>
  );
}
