import "@/styles/global.css";

import type { Metadata } from "next";
import type { ReactNode } from "react";

import { MONO_FONT, SANS_FONT } from "@/styles/fonts";

type RootLayoutProperties = {
  children: ReactNode;
};

export const metadata: Metadata = {
  title: "Hone",
  description: "Your agent gets sharper every night. Open source, on your own Vercel.",
  robots: { index: false, follow: false },
};

export default function RootLayout(properties: RootLayoutProperties): ReactNode {
  return (
    <html lang="en" className={`${SANS_FONT.variable} ${MONO_FONT.variable}`}>
      <body className="min-h-dvh font-sans antialiased">{properties.children}</body>
    </html>
  );
}
