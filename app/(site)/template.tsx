import type { ReactNode } from "react";

import { PageTransition } from "@/components/site/motion";

/** Remounts on navigation, so pages fade between each other (see PageTransition). */
export default function Template({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
