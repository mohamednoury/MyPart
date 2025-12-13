import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import Breadcrumbs from "@/components/Breadcrumbs";
import ThemeProvider from "@/components/ThemeProvider";
import "./globals.css";
import 'flowbite/dist/flowbite.css';

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: "ClasseTrack - Gestion de Présence",
  description: "Système de gestion de présence pour enseignants - Design minimaliste",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning className={`h-full ${inter.className}`}>
      <body
        className="antialiased h-full bg-gray-50 dark:bg-gray-900 transition-colors duration-300"
      >
        <ThemeProvider>
          <Sidebar />
          <div className="lg:pl-64">
            {/* Header with breadcrumbs */}
            <header className="sticky top-0 z-30 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 lg:px-8 py-4">
              <Breadcrumbs />
            </header>
            
            {/* Main content */}
            <main className="min-h-[calc(100vh-4rem)]">
              {children}
            </main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
