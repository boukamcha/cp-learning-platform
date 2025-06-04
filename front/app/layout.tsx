import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import Link from "next/link"

export const metadata: Metadata = {
  title: "v0 App",
  description: "Created with v0",
  generator: "v0.dev",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>
        <nav className="bg-gray-100 py-4 px-6">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-lg font-semibold">
                v0 App
              </Link>
              <Link href="/roadmap" className="text-sm font-medium hover:underline underline-offset-4">
                Roadmap
              </Link>
              <Link href="/chatbot" className="text-sm font-medium hover:underline underline-offset-4">
                Chatbot
              </Link>
              <Link href="/common-mistakes" className="text-sm font-medium hover:underline underline-offset-4">
                Common Mistakes
              </Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  )
}
