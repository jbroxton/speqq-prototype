import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist, Geist_Mono, DotGothic16 } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import { TabsProvider } from "@/contexts/tabs-context";
import { CurrentUserProvider } from "@/contexts/current-user-context";
import { getCurrentUser } from "@/lib/current-user";
import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const dotGothic16 = DotGothic16({
  variable: "--font-dotgothic16",
  weight: "400",
  subsets: ["latin"],
});

const dankMono = localFont({
  variable: "--font-dank-mono",
  display: "swap",
  src: [
    {
      path: "../../public/fonts/dank-mono/DankMono-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/dank-mono/DankMono-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../public/fonts/dank-mono/DankMono-Italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
});

export const metadata: Metadata = {
  title: "Speqq",
  description:
    "Speqq helps product managers craft PRDs and roadmaps with clarity.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const currentUser = await getCurrentUser();

  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${dankMono.variable} ${dotGothic16.variable} antialiased`}
      >
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <CurrentUserProvider user={currentUser}>
            <TabsProvider>
              {children}
              <Toaster />
            </TabsProvider>
          </CurrentUserProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
