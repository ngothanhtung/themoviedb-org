import Link from "next/link";
import { getMovies, searchMovies, getImageUrl, Movie } from "@/lib/tmdb";
import { Button } from "@/components/ui/button";
import { MovieImage } from "@/components/movie-image";
import { Search, Star, Film, TrendingUp, Calendar, Zap, AlertCircle } from "lucide-react";
import { Header } from "@/components/header";

interface PageProps {
  searchParams: Promise<{
    tab?: string;
    query?: string;
  }>;
}

export default async function Page({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const currentTab = resolvedSearchParams.tab || "popular";
  const query = resolvedSearchParams.query || "";

  let movies: Movie[] = [];
  let errorMsg = "";

  try {
    if (query) {
      const data = await searchMovies(query);
      movies = data.results || [];
    } else {
      const data = await getMovies(
        currentTab as "popular" | "trending" | "now_playing" | "upcoming"
      );
      movies = data.results || [];
    }
  } catch (err) {
    console.error("Error loading movies from TMDB:", err);
    errorMsg = "Không thể kết nối với dịch vụ dữ liệu TMDB. Vui lòng kiểm tra API Key của bạn.";
  }

  // Define tab configuration
  const tabs = [
    { id: "popular", label: "Phổ biến", icon: Star },
    { id: "trending", label: "Xu hướng", icon: TrendingUp },
    { id: "now_playing", label: "Đang chiếu", icon: Film },
    { id: "upcoming", label: "Sắp chiếu", icon: Calendar },
  ];

  // Select the top movie for the cinematic hero section
  const heroMovie = movies.length > 0 && !query ? movies[0] : null;
  // If we have a hero movie, exclude it from the grid to avoid redundancy
  const gridMovies = heroMovie ? movies.slice(1) : movies;

  return (
    <div className="min-h-screen bg-[#181818] text-white flex flex-col font-sans select-none selection:bg-[#da291c] selection:text-white">
      {/* 1. Header (Navigation & Search) */}
      <Header />

      {/* Mobile navigation menu */}
      <div className="md:hidden flex border-b border-[#303030] bg-[#181818]/90 overflow-x-auto py-3 px-6 gap-5 scrollbar-none">
        {tabs.map((tab) => {
          const isActive = currentTab === tab.id && !query;
          const IconComp = tab.icon;
          return (
            <Link
              key={tab.id}
              href={`/?tab=${tab.id}`}
              className={`flex items-center gap-1 text-[11px] font-bold tracking-[0.65px] uppercase shrink-0 transition-colors py-1 px-2 border ${
                isActive
                  ? "text-white border-[#da291c] bg-[#da291c]/10"
                  : "text-[#969696] border-transparent"
              }`}
            >
              <IconComp className="h-3 w-3" />
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* 2. Full-bleed Cinematic Hero Section */}
      {heroMovie && (
        <section className="relative w-full h-[65vh] md:h-[80vh] flex flex-col justify-end bg-black overflow-hidden border-b border-[#303030]">
          {/* Backdrop Image */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getImageUrl(heroMovie.backdrop_path, "original")}
            alt={heroMovie.title}
            className="absolute inset-0 w-full h-full object-cover opacity-60 scale-100 group-hover:scale-105 duration-700 pointer-events-none"
          />
          {/* Cinematic Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-black/40 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#181818]/90 via-transparent to-transparent pointer-events-none" />

          {/* Hero Content Overlay */}
          <div className="relative z-10 max-w-4xl p-6 md:p-16 space-y-4">
            <div className="inline-flex items-center gap-1.5 bg-[#da291c] text-white text-[10px] font-bold tracking-[1.1px] uppercase rounded-full px-2.5 py-0.5">
              <TrendingUp className="h-3 w-3" />
              Nổi bật tuần này
            </div>
            
            <h1 className="text-4xl md:text-6xl font-medium tracking-[-1px] text-white leading-tight uppercase max-w-2xl">
              {heroMovie.title}
            </h1>

            <div className="flex items-center gap-4 text-xs font-light text-[#969696]">
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-[#fff200] text-[#fff200]" />
                <span className="text-white font-medium">{heroMovie.vote_average.toFixed(1)}</span>
              </span>
              <span>•</span>
              <span>Năm phát hành: {heroMovie.release_date ? new Date(heroMovie.release_date).getFullYear() : "N/A"}</span>
            </div>

            <p className="text-sm md:text-base text-[#969696] max-w-xl line-clamp-3 leading-relaxed font-light">
              {heroMovie.overview || "Chưa có tóm tắt tiếng Việt cho phim này."}
            </p>

            <div className="pt-2">
              <Button asChild className="bg-[#da291c] hover:bg-[#b01e0a] text-white text-xs font-bold uppercase tracking-[1.4px] px-8 py-6 rounded-none h-auto transition-all duration-200">
                <Link href={`/movies/${heroMovie.id}`}>
                  Xem chi tiết
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-12 space-y-10">
        
        {/* Category Header or Search Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#303030]">
          <h2 className="text-xs uppercase tracking-[1.4px] font-bold text-white flex items-center gap-2">
            <span className="h-2.5 w-1 bg-[#da291c]" />
            {query ? `Kết quả tìm kiếm cho: "${query}"` : `${tabs.find((t) => t.id === currentTab)?.label} (${movies.length})`}
          </h2>
          {query && (
            <Link href="/" className="text-xs uppercase tracking-[1.4px] text-[#da291c] hover:underline">
              Xóa bộ lọc tìm kiếm
            </Link>
          )}
        </div>

        {/* Error State */}
        {errorMsg && (
          <div className="flex flex-col items-center justify-center p-12 border border-dashed border-[#da291c]/30 bg-[#da291c]/5 text-center space-y-3 rounded-none">
            <AlertCircle className="h-8 w-8 text-[#da291c]" />
            <h3 className="text-base font-bold uppercase tracking-wider text-white">Đã xảy ra lỗi</h3>
            <p className="text-xs text-[#969696] max-w-md">{errorMsg}</p>
            <Button asChild className="bg-[#da291c] hover:bg-[#b01e0a] text-white text-xs font-bold rounded-none uppercase tracking-[1.4px] px-4 py-2 mt-2 h-auto">
              <Link href="/">Quay lại trang chủ</Link>
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!errorMsg && movies.length === 0 && (
          <div className="text-center py-20 border border-[#303030] bg-[#303030]/10 rounded-none space-y-2">
            <Film className="h-10 w-10 text-[#969696] mx-auto opacity-40" />
            <h3 className="text-base font-bold uppercase tracking-wider text-[#969696]">Không tìm thấy phim nào</h3>
            <p className="text-xs text-[#666666]">Vui lòng thử lại với từ khóa khác.</p>
          </div>
        )}

        {/* 3. Movie Grid */}
        {!errorMsg && movies.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {gridMovies.map((movie) => {
              const releaseYear = movie.release_date
                ? new Date(movie.release_date).getFullYear()
                : "N/A";

              return (
                <Link
                  key={movie.id}
                  href={`/movies/${movie.id}`}
                  className="group flex flex-col bg-[#181818] border border-[#303030] overflow-hidden transition-all duration-300 hover:border-[#da291c] rounded-none"
                >
                  {/* Poster Image Container */}
                  <div className="aspect-[2/3] w-full relative overflow-hidden bg-[#303030] rounded-none">
                    <MovieImage
                      src={getImageUrl(movie.poster_path, "w500")}
                      alt={movie.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 rounded-none"
                      loading="lazy"
                      fallbackSrc="https://placehold.co/500x750/303030/ffffff?text=No+Poster"
                    />
                    
                    {/* Rating Badge Pill */}
                    <div className="absolute top-2 right-2 bg-[#da291c] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-md flex items-center gap-0.5">
                      <Star className="h-2.5 w-2.5 fill-white text-white" />
                      <span>{movie.vote_average ? movie.vote_average.toFixed(1) : "0.0"}</span>
                    </div>
                  </div>

                  {/* Text Details */}
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-2 bg-[#303030]/20 border-t border-[#303030] group-hover:bg-[#303030]/50 transition-colors duration-300">
                    <h3 className="text-sm font-medium text-white group-hover:text-[#da291c] transition-colors duration-200 line-clamp-1 uppercase tracking-[0.2px]">
                      {movie.title}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-[#969696] font-light">
                      <span>Năm: {releaseYear}</span>
                      <span className="text-[10px] uppercase tracking-wider border border-[#303030] px-1 bg-[#181818]/60 text-white">TMDB</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* 4. Footer */}
      <footer className="w-full bg-[#181818] border-t border-[#303030] px-6 md:px-12 py-10 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-6 mt-auto">
        <div className="space-y-2">
          <div className="text-[#da291c] font-bold text-sm tracking-[2px] uppercase">
            ROSSO<span className="text-white font-light">CINEMA</span>
          </div>
          <p className="text-[11px] text-[#969696] font-light">
            © {new Date().getFullYear()} Rosso Cinema. Thiết kế lấy cảm hứng từ Ferrari Dark Style.
          </p>
        </div>
        <div className="flex items-center gap-6 text-[11px] text-[#969696] uppercase tracking-wider font-medium">
          <Link href="/" className="hover:text-white transition-colors duration-200">Trang chủ</Link>
          <span>•</span>
          <span className="text-white">API themoviedb.org</span>
          <span>•</span>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors duration-200">Github</a>
        </div>
      </footer>
    </div>
  );
}
