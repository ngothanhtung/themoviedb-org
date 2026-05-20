import Link from "next/link";
import { getPopularActors, getImageUrl, PopularActor } from "@/lib/tmdb";
import { MovieImage } from "@/components/movie-image";
import { Header } from "@/components/header";
import { Star, Zap, ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PageProps {
  searchParams: Promise<{
    page?: string;
  }>;
}

export default async function ActorsPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const page = parseInt(resolvedSearchParams.page || "1", 10);

  let actors: PopularActor[] = [];
  let totalPages = 1;
  let errorMsg = "";

  try {
    const data = await getPopularActors(page);
    actors = data.results || [];
    totalPages = Math.min(data.total_pages || 1, 500); // TMDB limits page queries to 500
  } catch (err) {
    console.error("Error loading actors from TMDB:", err);
    errorMsg = "Không thể tải danh sách diễn viên. Vui lòng kiểm tra lại kết nối.";
  }

  return (
    <div className="min-h-screen bg-[#181818] text-white flex flex-col font-sans select-none selection:bg-[#da291c] selection:text-white">
      {/* 1. Header (Navigation & Search) */}
      <Header />

      {/* 2. Main Content */}
      <main className="max-w-7xl mx-auto w-full px-6 md:px-12 py-10 flex-1 flex flex-col">
        {/* Title Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#303030] mb-8">
          <h1 className="text-sm uppercase tracking-[1.4px] font-bold text-white flex items-center gap-2">
            <span className="h-2.5 w-1 bg-[#da291c]" />
            Diễn viên nổi tiếng ({page}/{totalPages})
          </h1>
          <span className="text-[10px] text-[#969696] uppercase tracking-wider">TMDB People</span>
        </div>

        {errorMsg ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-20">
            <AlertCircle className="h-12 w-12 text-[#da291c]" />
            <h2 className="text-lg font-bold uppercase tracking-wider">Đã xảy ra lỗi</h2>
            <p className="text-xs text-[#969696] max-w-md">{errorMsg}</p>
          </div>
        ) : actors.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-20">
            <p className="text-sm text-[#969696] italic">Không tìm thấy diễn viên nào.</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between">
            {/* Grid of Actors */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 mb-12">
              {actors.map((actor) => {
                const knownForText = actor.known_for
                  ? actor.known_for
                      .map((item: any) => item.title || item.name)
                      .filter(Boolean)
                      .slice(0, 2)
                      .join(", ")
                  : "N/A";

                return (
                  <Link
                    key={actor.id}
                    href={`/actors/${actor.id}`}
                    className="group flex flex-col bg-[#181818] border border-[#303030] overflow-hidden transition-all duration-300 hover:border-[#da291c] rounded-none"
                  >
                    {/* Profile Image Container */}
                    <div className="aspect-[3/4] w-full relative overflow-hidden bg-[#303030] rounded-none">
                      <MovieImage
                        src={getImageUrl(actor.profile_path, "w500")}
                        alt={actor.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 rounded-none"
                        loading="lazy"
                        fallbackSrc="https://placehold.co/500x750/303030/ffffff?text=No+Photo"
                      />
                      
                      {/* Popularity Badge */}
                      <div className="absolute top-2 right-2 bg-[#da291c] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-md flex items-center gap-0.5">
                        <Star className="h-2.5 w-2.5 fill-white text-white" />
                        <span>{actor.popularity ? actor.popularity.toFixed(0) : "0"}</span>
                      </div>
                    </div>

                    {/* Text Details */}
                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-2 bg-[#303030]/20 border-t border-[#303030] group-hover:bg-[#303030]/50 transition-colors duration-300">
                      <h3 className="text-sm font-medium text-white group-hover:text-[#da291c] transition-colors duration-200 line-clamp-1 uppercase tracking-[0.2px]">
                        {actor.name}
                      </h3>
                      <div className="flex flex-col gap-1 text-[11px] text-[#969696] font-light">
                        <span className="line-clamp-1">Nổi bật: {knownForText}</span>
                        <span className="text-[9px] uppercase tracking-wider border border-[#303030] self-start px-1 bg-[#181818]/60 text-white mt-1">
                          {actor.known_for_department || "Diễn xuất"}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between border-t border-[#303030] pt-6 mt-auto">
              <span className="text-xs text-[#969696] font-light">
                Trang <span className="text-white font-medium">{page}</span> trên <span className="text-white font-medium">{totalPages}</span>
              </span>
              <div className="flex items-center gap-3">
                <Button
                  asChild
                  variant="outline"
                  disabled={page <= 1}
                  className={`border-[#303030] text-xs font-bold rounded-none uppercase tracking-[1px] h-9 px-4 transition-all ${
                    page <= 1 ? "opacity-50 pointer-events-none" : "text-[#969696] hover:text-white hover:border-white"
                  }`}
                >
                  <Link href={`/actors?page=${page - 1}`} className="flex items-center gap-1.5">
                    <ChevronLeft className="h-4 w-4" />
                    Trang trước
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  disabled={page >= totalPages}
                  className={`border-[#303030] text-xs font-bold rounded-none uppercase tracking-[1px] h-9 px-4 transition-all ${
                    page >= totalPages ? "opacity-50 pointer-events-none" : "text-[#969696] hover:text-white hover:border-white"
                  }`}
                >
                  <Link href={`/actors?page=${page + 1}`} className="flex items-center gap-1.5">
                    Trang sau
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 3. Footer */}
      <footer className="w-full bg-[#181818] border-t border-[#303030] px-6 md:px-12 py-10 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-6 mt-12">
        <div className="space-y-2">
          <div className="text-[#da291c] font-bold text-sm tracking-[2px] uppercase">
            ROSSO<span className="text-white font-light">CINEMA</span>
          </div>
          <p className="text-[11px] text-[#969696] font-light">
            © {new Date().getFullYear()} Rosso Cinema. Thiết kế lấy cảm hứng từ Ferrari Dark Style.
          </p>
        </div>
        <div className="text-[10px] text-[#666666] uppercase tracking-widest font-bold">
          Sức mạnh & Đẳng cấp
        </div>
      </footer>
    </div>
  );
}
