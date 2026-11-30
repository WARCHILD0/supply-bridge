import type { Metadata } from "next";
import "../style.css";

export const metadata: Metadata = {
  title: "Supply Bridge | Care supplies, connected",
  description: "Find essential supplies across your care network before a shortage slows treatment.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
