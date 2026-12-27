import { ReactNode } from "react";
import CreatorLayout from "@/app/creator/layout";

export default function DiscoveryLayout({ children }: { children: ReactNode }) {
  return <CreatorLayout>{children}</CreatorLayout>;
}
