import type { Metadata } from "next"
import ClientHomePage from "./ClientHomePage"

export const metadata: Metadata = {
  title: "CP Learning Academy",
  description: "Master competitive programming with structured learning paths and daily guidance",
}

export default function HomePage() {
  return <ClientHomePage />
}
