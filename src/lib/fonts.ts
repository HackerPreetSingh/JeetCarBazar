import { Mukta, Poppins } from "next/font/google";

export const poppins = Poppins({
  subsets: ["latin", "devanagari"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const mukta = Mukta({
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mukta",
  display: "swap",
});

export const fontVariables = `${poppins.variable} ${mukta.variable}`;
