"use client";

import * as React from "react";
import { CastMember, getImageUrl } from "@/lib/tmdb";
import { ActorSheet } from "@/components/actor-sheet";
import { User } from "lucide-react";

interface CastSectionProps {
  cast: CastMember[];
}

export function CastSection({ cast }: CastSectionProps) {
  const [selectedActorId, setSelectedActorId] = React.useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  // Filter to show cast members with profile pictures first, limit to top 15
  const topCast = React.useMemo(() => {
    return [...cast]
      .sort((a, b) => {
        if (a.profile_path && !b.profile_path) return -1;
        if (!a.profile_path && b.profile_path) return 1;
        return a.order - b.order;
      })
      .slice(0, 18);
  }, [cast]);

  const handleActorClick = (id: number) => {
    setSelectedActorId(id);
    setSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#303030]">
        <h2 className="text-xs uppercase tracking-[1.4px] font-bold text-white flex items-center gap-2">
          <span className="h-2.5 w-1 bg-[#da291c]" />
          Dàn diễn viên ({cast.length})
        </h2>
        <span className="text-[10px] text-[#969696] uppercase tracking-wider">Nhấp để xem chi tiết</span>
      </div>

      {topCast.length === 0 ? (
        <p className="text-xs text-[#969696] italic">Chưa có thông tin về dàn diễn viên.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {topCast.map((actor) => (
            <button
              key={`${actor.id}-${actor.character}`}
              onClick={() => handleActorClick(actor.id)}
              className="flex flex-col text-left group bg-[#303030]/20 hover:bg-[#303030]/65 border border-[#303030] rounded-none overflow-hidden transition-all duration-300 hover:border-[#da291c] w-full"
            >
              {/* Headshot image */}
              <div className="aspect-[3/4] w-full bg-[#303030] relative overflow-hidden rounded-none">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getImageUrl(actor.profile_path, "w185")}
                  alt={actor.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 rounded-none"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://placehold.co/185x278/181818/ffffff?text=No+Photo";
                  }}
                />
              </div>

              {/* Actor details formatted as driver-card (bg canvas-elevated, text ink, rounded none, padding) */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-1 bg-[#303030]/40 group-hover:bg-[#303030]/80 transition-colors duration-300">
                <p className="text-sm font-medium text-white truncate group-hover:text-[#da291c] transition-colors duration-200 uppercase tracking-[0.2px]">
                  {actor.name}
                </p>
                <p className="text-[11px] text-[#969696] truncate font-light">
                  vai {actor.character || "N/A"}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Slide-over sheet for actor profile & filmography details */}
      <ActorSheet
        actorId={selectedActorId}
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
    </div>
  );
}
