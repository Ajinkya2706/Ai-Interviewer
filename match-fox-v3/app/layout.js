import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from 'sonner';
import Script from "next/script";
import ThemeProviderWrapper from "./context/ThemeProviderWrapper";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
  title: "MockElevate – AI Mock Interview Platform",
  description: "AI powered mock interview platform, resume builder & LinkedIn optimization.",
  robots: "index, follow",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${inter.variable} antialiased`}>
          <ThemeProviderWrapper>
            <Script 
              src="https://checkout.razorpay.com/v1/checkout.js" 
              strategy="lazyOnload" 
            />
            <Toaster position="top-right" richColors />
            {children}
          </ThemeProviderWrapper>
        </body>
      </html>
    </ClerkProvider>
  );
}
