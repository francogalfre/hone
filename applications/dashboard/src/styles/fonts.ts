import { Fragment_Mono, Schibsted_Grotesk } from "next/font/google";

export const SANS_FONT = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap",
});

export const MONO_FONT = Fragment_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-fragment",
  display: "swap",
});
