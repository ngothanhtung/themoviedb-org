"use client";

import * as React from "react";
import Link from "next/link";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { MovieImage } from "@/components/movie-image";
import { getImageUrl, ActorDetails, ActorMovieCredit } from "@/lib/tmdb";
import { Calendar, MapPin, Star, Film, Loader2 } from "lucide-react";

interface ActorSheetProps {
  actorId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ActorSheet({ actorId, isOpen, onClose }: ActorSheetProps) {
  const [loading, setLoading] = React.useState(false);
  const [actor, setActor] = React.useState<ActorDetails | null>(null);
  const [credits, setCredits] = React.useState<ActorMovieCredit[]>([]);

  React.useEffect(() => {
    if (!actorId || !isOpen) return;

    const loadActorData = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/actors/${actorId}`);
        if (!response.ok) {
          throw new Error("Failed to load actor data");
        }
        
        const data = await response.json();
        setActor(data.details);
        
        // Sort credits by rating from highest to lowest
        const sorted = (data.credits || [])
          .filter((m: ActorMovieCredit) => m.title && m.release_date)
          .sort((a: ActorMovieCredit, b: ActorMovieCredit) => b.vote_average - a.vote_average);
        
        setCredits(sorted);
      } catch (error) {
        console.error("Failed to load actor data from API:", error);
      } finally {
        setLoading(false);
      }
    };

    loadActorData();
  }, [actorId, isOpen]);

  // Reset states when closed
  React.useEffect(() => {
    if (!isOpen) {
      setActor(null);
      setCredits([]);
    }
  }, [isOpen]);

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent 
        side="right" 
        className="w-full sm:max-w-md bg-[#181818] border-l border-[#303030] p-0 text-white flex flex-col h-full rounded-none"
      >
        <SheetHeader className="p-6 border-b border-[#303030] shrink-0 text-left">
          <SheetTitle className="text-xl font-medium tracking-wide uppercase text-white">
            {loading ? "Đang tải..." : actor?.name || "Chi tiết diễn viên"}
          </SheetTitle>
          <SheetDescription className="text-xs tracking-wider uppercase text-[#969696]">
            Thông tin tiểu sử và danh sách phim
          </SheetDescription>
        </SheetHeader>

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-[#da291c]" />
            <p className="text-xs uppercase tracking-wider text-[#969696]">Đang tải dữ liệu diễn viên...</p>
          </div>
        ) : actor ? (
          <div className="flex-1 overflow-y-auto p-6 scrollbar-dark">
              {/* Actor Headshot & Main Info */}
              <div className="flex flex-col sm:flex-row gap-4 items-start pb-6 border-b border-[#303030]">
                <div className="w-32 h-44 shrink-0 bg-[#303030] relative border border-[#303030] rounded-none overflow-hidden">
                  <MovieImage
                    src={getImageUrl(actor.profile_path, "w185")}
                    alt={actor.name}
                    className="w-full h-full object-cover rounded-none"
                    fallbackSrc="https://placehold.co/185x278/181818/ffffff?text=No+Photo"
                  />
                </div>
                <div className="space-y-3">
                  <h3 className="text-lg font-medium text-white uppercase tracking-wide">{actor.name}</h3>
                  
                  {actor.birthday && (
                    <div className="flex items-center gap-2 text-xs text-[#969696]">
                      <Calendar className="h-3.5 w-3.5 text-[#da291c]" />
                      <span>
                        Sinh ngày: {actor.birthday}
                        {actor.deathday && ` - Mất ngày: ${actor.deathday}`}
                      </span>
                    </div>
                  )}

                  {actor.place_of_birth && (
                    <div className="flex items-center gap-2 text-xs text-[#969696]">
                      <MapPin className="h-3.5 w-3.5 text-[#da291c]" />
                      <span>{actor.place_of_birth}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-xs text-[#969696]">
                    <Star className="h-3.5 w-3.5 fill-[#fff200] text-[#fff200]" />
                    <span>Độ phổ biến: {actor.popularity.toFixed(1)}</span>
                  </div>
                </div>
              </div>

              {/* Biography Section */}
              {actor.biography && (
                <div className="py-6 border-b border-[#303030] space-y-2">
                  <h4 className="text-xs uppercase tracking-[1.4px] text-white font-bold">Tiểu sử</h4>
                  <p className="text-sm text-[#969696] leading-relaxed text-justify whitespace-pre-line font-light">
                    {actor.biography}
                  </p>
                </div>
              )}

              {/* Filmography Section */}
              <div className="py-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs uppercase tracking-[1.4px] text-white font-bold flex items-center gap-2">
                    <Film className="h-3.5 w-3.5 text-[#da291c]" />
                    Phim đã tham gia ({credits.length})
                  </h4>
                  <span className="text-[10px] text-[#969696] uppercase tracking-wider">Xếp theo điểm số</span>
                </div>

                <div className="space-y-2.5">
                  {credits.length === 0 ? (
                    <p className="text-xs text-[#969696] italic">Chưa tìm thấy phim tham gia nào.</p>
                  ) : (
                    credits.map((movie) => {
                      const releaseYear = movie.release_date
                        ? new Date(movie.release_date).getFullYear()
                        : "N/A";
                      
                      return (
                        <Link
                          key={`${movie.id}-${movie.character}`}
                          href={`/movies/${movie.id}`}
                          onClick={onClose}
                          className="flex gap-3 p-2 bg-[#303030]/20 hover:bg-[#303030]/75 border border-[#303030]/40 transition-colors duration-200 group rounded-none"
                        >
                          <div className="w-14 h-20 shrink-0 bg-[#303030] relative overflow-hidden border border-[#303030] rounded-none">
                            <MovieImage
                              src={getImageUrl(movie.poster_path, "w185")}
                              alt={movie.title}
                              className="w-full h-full object-cover rounded-none"
                              fallbackSrc="https://placehold.co/185x278/181818/ffffff?text=N/A"
                            />
                          </div>
                          
                          <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                            <div>
                              <p className="text-sm font-medium text-white truncate group-hover:text-[#da291c] transition-colors duration-200">
                                {movie.title}
                              </p>
                              {movie.character && (
                                <p className="text-xs text-[#969696] truncate font-light">
                                  vai {movie.character}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-[#969696]">{releaseYear}</span>
                              <div className="flex items-center gap-1">
                                <Star className="h-3 w-3 fill-[#da291c] text-[#da291c]" />
                                <span className="text-xs font-medium text-white">
                                  {movie.vote_average ? movie.vote_average.toFixed(1) : "0.0"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </Link>
                      );
                    })
                  )}
                </div>
              </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-6 text-center text-[#969696] text-sm">
            Không tìm thấy thông tin diễn viên.
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
