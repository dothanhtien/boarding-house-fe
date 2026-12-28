import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { Lexend } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import "flatpickr/dist/flatpickr.css";
import { SidebarProvider } from "@/context/SidebarContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { QueryProvider } from "@/providers/QueryProvider";

const themeInitScript = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

const lexend = Lexend({
  subsets: ["latin", "vietnamese"],
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${lexend.className} dark:bg-gray-900`}>
        <NextIntlClientProvider>
          <QueryProvider>
            <ThemeProvider>
              <SidebarProvider>{children}</SidebarProvider>
            </ThemeProvider>
          </QueryProvider>
        </NextIntlClientProvider>
        <Toaster richColors position="top-right" closeButton />
      </body>
    </html>
  );
}
