import type { ReactNode } from "react";

import { PageTransition } from "@/components/site/motion";

/** Remounts when the item (slug) changes, so moving between items fades too (see PageTransition). */
export default function Template({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
