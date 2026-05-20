"use client";

import Link from "next/link";
import { useSearchParams, usePathname } from "next/navigation";
import { Zap, Search, Star, TrendingUp, Film, Calendar } from "lucide-react";
import * as React from "react";

function HeaderContent() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const currentTab = searchParams.get("tab") || "popular";
  const query = searchParams.get("query") || "";
  const isActorsPage = pathname.startsWith("/actors");

  const tabs = [
    { id: "popular", label: "Phổ biến", icon: Star },
    { id: "trending", label: "Xu hướng", icon: TrendingUp },
    { id: "now_playing", label: "Đang chiếu", icon: Film },
    { id: "upcoming", label: "Sắp chiếu", icon: Calendar },
  ];

  return (
    <header className="sticky top-0 z-40 w-full h-16 bg-[#181818]/95 backdrop-blur-md border-b border-[#303030] flex items-center justify-between px-6 md:px-12 select-none">
      <div className="flex items-center gap-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-xl font-bold tracking-[2px] uppercase text-[#da291c] flex items-center gap-1.5">
            <Zap className="h-5 w-5 fill-[#da291c]" />
            ROSSO<span className="text-white font-light">CINEMA</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          {tabs.map((tab) => {
            const isActive = currentTab === tab.id && !query && !isActorsPage;
            return (
              <Link
                key={tab.id}
                href={`/?tab=${tab.id}`}
                className={`text-xs font-bold tracking-[0.65px] uppercase transition-colors duration-200 py-1 border-b ${
                  isActive
                    ? "text-white border-[#da291c]"
                    : "text-[#969696] border-transparent hover:text-white"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
          <Link
            href="/actors"
            className={`text-xs font-bold tracking-[0.65px] uppercase transition-colors duration-200 py-1 border-b ${
              isActorsPage
                ? "text-white border-[#da291c]"
                : "text-[#969696] border-transparent hover:text-white"
            }`}
          >
            Diễn viên
          </Link>
        </nav>
      </div>

      {/* Search Input on Dark */}
      <div className="w-64 md:w-80">
        <form action="/" method="GET" className="relative flex items-center">
          <input
            type="text"
            name="query"
            defaultValue={query}
            placeholder="Tìm kiếm phim..."
            className="w-full bg-[#181818] text-white text-xs border border-[#303030] rounded-sm py-2 px-3 pr-10 focus:outline-none focus:border-[#da291c] transition-colors duration-200 placeholder-[#666666]"
          />
          <button type="submit" className="absolute right-3 text-[#969696] hover:text-white transition-colors duration-200">
            <Search className="h-4 w-4" />
          </button>
        </form>
      </div>
    </header>
  );
}

export function Header() {
  return (
    <React.Suspense fallback={
      <header className="sticky top-0 z-40 w-full h-16 bg-[#181818]/95 backdrop-blur-md border-b border-[#303030] flex items-center justify-between px-6 md:px-12 select-none">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-xl font-bold tracking-[2px] uppercase text-[#da291c] flex items-center gap-1.5">
              <Zap className="h-5 w-5 fill-[#da291c]" />
              ROSSO<span className="text-white font-light">CINEMA</span>
            </span>
          </Link>
        </div>
      </header>
    }>
      <HeaderContent />
    </React.Suspense>
  );
}
