import { Inter } from "next/font/google";

/** The admin panel uses Inter (Admin.dc.html), not the public site's fonts. */
export const adminFont = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
