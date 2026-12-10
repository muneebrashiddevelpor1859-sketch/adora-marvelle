import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["300","400","500","600"], style: ["normal","italic"], variable: "--serif" });
const sans = Jost({ subsets: ["latin"], weight: ["300","400","500"], variable: "--sans" });
export const metadata = { title: "Adora Mavelle | Luxury Perfumes", description: "Adora Mavelle - niche luxury perfumes, composed in small batches." };
export default function RootLayout({ children }) {
  return (<html lang="en"><body className={`${serif.variable} ${sans.variable}`}>{children}</body></html>);
}
// 