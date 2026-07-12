import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { W3bExampleComponent } from "../components/W3bExampleComponent";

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

export const metadata: Metadata = {
  title: "w3bsauce Demo",
  description: "Modern web3 connector demo powered by w3bsauce",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <W3bExampleComponent />
        {children}
      </body>
    </html>
  );
}
