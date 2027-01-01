import { ReactNode } from "react";
import {
  BrandBottomNav,
  BrandSidebar,
} from "../components/brand/BrandNav";

export default function BrandLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#1c1917] text-[#fafaf9]">
      <BrandSidebar />

      <div className="lg:pl-64">
        {/* Bottom padding keeps content clear of the mobile tab bar */}
        <main className="mx-auto max-w-6xl px-6 pb-28 pt-6 lg:px-10 lg:pb-10 lg:pt-10">
          {children}
        </main>
      </div>

      <BrandBottomNav />
    </div>
  );
}
