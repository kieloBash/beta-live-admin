import { Roboto, Public_Sans } from "next/font/google"

import "./globals.css"
import { cn } from "@/lib/utils"

const publicSansHeading = Public_Sans({ subsets: ["latin"], variable: "--font-heading" })

const roboto = Roboto({ subsets: ["latin"], variable: "--font-sans" })

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={cn("antialiased", roboto.variable, publicSansHeading.variable)}
    >
      <body>{children}</body>
    </html>
  )
}