import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { Toaster } from "sonner";
import NextTopLoader from "nextjs-toploader";

import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth-provider";
import AppNav from "@/components/navigation/app-nav";
import AdminNav from "@/components/navigation/admin/dashboard-nav";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TechStore",
    template: "%s | TechStore",
  },
  description:
    "Discover premium technology, including smartphones, laptops, tablets, and accessories.",
  openGraph: {
    images: ["/images/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={GeistSans.className}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <NextTopLoader
              color="var(--foreground)"
              showSpinner={false}
            />

            <AdminNav />
            <AppNav />

            {children}

            <Toaster
              position="top-center"
              richColors
              closeButton
            />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}