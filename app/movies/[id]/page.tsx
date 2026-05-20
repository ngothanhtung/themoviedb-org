import Link from "next/link";
import { getMovieDetails, getMovieVideos, getSimilarMovies, getImageUrl, Video, Movie } from "@/lib/tmdb";
import { CastSection } from "@/components/cast-section";
import { Button } from "@/components/ui/button";
import { MovieImage } from "@/components/movie-image";
import { Header } from "@/components/header";
import { Badge } from "@/components/ui/badge";
import { Play, Clock, Globe, DollarSign, Calendar, Zap, Star, ArrowLeft, ExternalLink, AlertCircle } from "lucide-react";

interface MoviePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function MoviePage({ params }: MoviePageProps) {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  let movie: any = null;
  let similarMovies: Movie[] = [];
  let errorMsg = "";

  try {
    const [detailsResult, similarResult] = await Promise.all([
      getMovieDetails(id),
      getSimilarMovies(id).catch((err) => {
        console.error("Failed to load similar movies:", err);
        return { results: [] };
      }),
    ]);
    movie = detailsResult;
    similarMovies = similarResult.results || [];
  } catch (err) {
    console.error("Failed to load movie details:", err);
    errorMsg = "Không thể tải chi tiết bộ phim này. Vui lòng kiểm tra lại ID phim hoặc kết nối của bạn.";
  }

  // Format currency helpers
  const formatCurrency = (value: number) => {
    if (!value || value === 0) return "N/A";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Format runtime helper
  const formatRuntime = (minutes: number) => {
    if (!minutes) return "N/A";
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${minutes}m`;
  };

  // Filter YouTube trailers
  let trailers = movie?.videos?.results?.filter(
    (v: Video) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser")
  ) || [];

  // Fallback to English trailers if Vietnamese list is empty
  if (trailers.length === 0 && movie?.id) {
    try {
      const engVideos = await getMovieVideos(String(movie.id), "en-US");
      trailers = engVideos.results?.filter(
        (v: Video) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser")
      ) || [];
    } catch (err) {
      console.error("Failed to load English fallback videos:", err);
    }
  }

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-[#181818] text-white flex flex-col items-center justify-center p-6 text-center space-y-4 select-none">
        <AlertCircle className="h-12 w-12 text-[#da291c]" />
        <h2 className="text-xl font-bold uppercase tracking-wider">Đã xảy ra lỗi</h2>
        <p className="text-sm text-[#969696] max-w-md">{errorMsg}</p>
        <Button asChild className="bg-[#da291c] hover:bg-[#b01e0a] text-white text-xs font-bold rounded-none uppercase tracking-[1.4px] px-6 py-3 h-auto">
          <Link href="/">Quay lại trang chủ</Link>
        </Button>
      </div>
    );
  }

  const releaseYear = movie?.release_date
    ? new Date(movie.release_date).getFullYear()
    : "N/A";

  return (
    <div className="min-h-screen bg-[#181818] text-white flex flex-col font-sans select-none selection:bg-[#da291c] selection:text-white">
      {/* Header navigation bar */}
      <Header />

      {/* Cinematic Hero Backdrop Cover */}
      <section className="relative w-full h-[60vh] md:h-[75vh] flex flex-col justify-end bg-black overflow-hidden border-b border-[#303030]">
        {/* Backdrop Image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={getImageUrl(movie.backdrop_path, "original")}
          alt={movie.title}
          className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none"
        />
        
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-black/30 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#181818]/90 via-transparent to-transparent pointer-events-none" />

        {/* Hero Meta details */}
        <div className="relative z-10 max-w-7xl mx-auto w-full p-6 md:p-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-4 max-w-3xl">
            {/* Genre Badge pills */}
            <div className="flex flex-wrap gap-2">
              {movie.genres?.map((genre: any) => (
                <span
                  key={genre.id}
                  className="bg-[#303030] text-white text-[10px] font-bold uppercase tracking-[1.1px] px-3 py-1 rounded-full border border-[#303030]/60 shadow-sm"
                >
                  {genre.name}
                </span>
              ))}
            </div>

            <h1 className="text-3xl md:text-5xl lg:text-6xl font-medium tracking-[-1px] text-white uppercase leading-tight">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="text-sm md:text-base italic text-[#969696] font-light">
                &ldquo;{movie.tagline}&rdquo;
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs font-light text-[#969696]">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#da291c]" />
                {movie.release_date || "N/A"}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#da291c]" />
                {formatRuntime(movie.runtime)}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-[#da291c]" />
                {movie.original_language?.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Special Spec-cell display for TMDB vote average (from DESIGN.md F1 layout style) */}
          <div className="shrink-0 flex flex-col items-start md:items-end p-4 border-l md:border-l-0 md:border-r border-[#da291c]/80 md:pr-6 bg-[#303030]/20 md:bg-transparent rounded-none">
            <span className="text-6xl md:text-7xl font-bold tracking-[-2px] text-white leading-none flex items-start">
              {movie.vote_average ? movie.vote_average.toFixed(1) : "0.0"}
              <Star className="h-4 w-4 text-[#fff200] fill-[#fff200] mt-1 ml-0.5" />
            </span>
            <span className="text-[10px] tracking-[1.1px] text-[#969696] uppercase font-bold mt-1.5">
              ĐIỂM ĐÁNH GIÁ (TMDB)
            </span>
            <span className="text-[9px] text-[#666666] tracking-wider uppercase">
              Từ {movie.vote_count || 0} phiếu bầu
            </span>
          </div>
        </div>
      </section>

      {/* Main Details and Sections */}
      <main className="max-w-7xl w-full mx-auto p-6 md:p-12 space-y-12">
        {/* Info Grid (Poster & Synopsis & Tech Details) */}
        <section className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8 md:gap-12 pb-12 border-b border-[#303030]">
          {/* Poster Column */}
          <div className="w-full max-w-[280px] mx-auto bg-[#303030] relative overflow-hidden border border-[#303030] rounded-none aspect-[2/3]">
            <MovieImage
              src={getImageUrl(movie.poster_path, "w500")}
              alt={movie.title}
              className="w-full h-full object-cover rounded-none"
              fallbackSrc="https://placehold.co/500x750/303030/ffffff?text=No+Poster"
            />
          </div>

          {/* Details Column */}
          <div className="space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-xs uppercase tracking-[1.4px] text-white font-bold flex items-center gap-2">
                <span className="h-2.5 w-1 bg-[#da291c]" />
                Tóm tắt nội dung
              </h3>
              <p className="text-sm md:text-base text-[#969696] leading-relaxed font-light text-justify whitespace-pre-line">
                {movie.overview || "Chưa có tóm tắt tiếng Việt chính thức cho bộ phim này từ TMDB."}
              </p>
            </div>

            {/* Sub-grid of details properties */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-[#303030] bg-[#303030]/10 p-5 rounded-none border-l-2 border-l-[#da291c]">
              <div className="space-y-1">
                <span className="text-[10px] text-[#666666] uppercase tracking-wider block">Trạng thái</span>
                <span className="text-xs font-medium text-white uppercase tracking-[0.5px]">{movie.status || "N/A"}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-[#666666] uppercase tracking-wider block">Ngôn ngữ gốc</span>
                <span className="text-xs font-medium text-white uppercase tracking-[0.5px]">{movie.original_language?.toUpperCase() || "N/A"}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-[#666666] uppercase tracking-wider block">Ngân sách</span>
                <span className="text-xs font-medium text-white tracking-[0.5px] flex items-center">
                  <DollarSign className="h-3 w-3 text-[#969696]" />
                  {formatCurrency(movie.budget)}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-[#666666] uppercase tracking-wider block">Doanh thu</span>
                <span className="text-xs font-medium text-white tracking-[0.5px] flex items-center">
                  <DollarSign className="h-3 w-3 text-[#969696]" />
                  {formatCurrency(movie.revenue)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Phim liên quan Section */}
        {similarMovies.length > 0 && (
          <section className="pb-12 border-b border-[#303030] space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#303030]">
              <h2 className="text-xs uppercase tracking-[1.4px] font-bold text-white flex items-center gap-2">
                <span className="h-2.5 w-1 bg-[#da291c]" />
                Phim liên quan ({similarMovies.length})
              </h2>
              <span className="text-[10px] text-[#969696] uppercase tracking-wider">Cuộn ngang để xem thêm</span>
            </div>

            <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-dark select-none">
              {similarMovies.map((recMovie) => {
                const recYear = recMovie.release_date
                  ? new Date(recMovie.release_date).getFullYear()
                  : "N/A";

                return (
                  <Link
                    key={recMovie.id}
                    href={`/movies/${recMovie.id}`}
                    className="w-[150px] sm:w-[180px] shrink-0 group flex flex-col bg-[#181818] border border-[#303030] overflow-hidden transition-all duration-300 hover:border-[#da291c] rounded-none"
                  >
                    {/* Poster Image */}
                    <div className="aspect-[2/3] w-full relative overflow-hidden bg-[#303030] rounded-none">
                      <MovieImage
                        src={getImageUrl(recMovie.poster_path, "w500")}
                        alt={recMovie.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 rounded-none"
                        loading="lazy"
                        fallbackSrc="https://placehold.co/500x750/303030/ffffff?text=No+Poster"
                      />
                      
                      {/* Rating Badge */}
                      <div className="absolute top-2 right-2 bg-[#da291c] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-md flex items-center gap-0.5">
                        <Star className="h-2.5 w-2.5 fill-white text-white" />
                        <span>{recMovie.vote_average ? recMovie.vote_average.toFixed(1) : "0.0"}</span>
                      </div>
                    </div>

                    {/* Text info */}
                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-2 bg-[#303030]/20 border-t border-[#303030] group-hover:bg-[#303030]/50 transition-colors duration-300">
                      <h3 className="text-sm font-medium text-white group-hover:text-[#da291c] transition-colors duration-200 line-clamp-1 uppercase tracking-[0.2px]">
                        {recMovie.title}
                      </h3>
                      <div className="flex items-center justify-between text-xs text-[#969696] font-light">
                        <span>Năm: {recYear}</span>
                        <span className="text-[10px] uppercase tracking-wider border border-[#303030] px-1 bg-[#181818]/60 text-white">TMDB</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Dàn diễn viên Section */}
        <section className="pb-12 border-b border-[#303030]">
          <CastSection cast={movie.credits?.cast || []} />
        </section>

        {/* Trailers Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#303030]">
            <h2 className="text-xs uppercase tracking-[1.4px] font-bold text-white flex items-center gap-2">
              <span className="h-2.5 w-1 bg-[#da291c]" />
              Danh sách Trailer & Video ({trailers.length})
            </h2>
            <span className="text-[10px] text-[#969696] uppercase tracking-wider">Xem trên YouTube</span>
          </div>

          {trailers.length === 0 ? (
            <p className="text-xs text-[#969696] italic">Chưa tìm thấy đoạn Trailer nào.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {trailers.map((video: Video) => (
                <a
                  key={video.id}
                  href={`https://www.youtube.com/watch?v=${video.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col bg-[#303030]/20 border border-[#303030] hover:border-[#da291c] rounded-none overflow-hidden transition-all duration-300"
                >
                  {/* YouTube Video Thumbnail */}
                  <div className="aspect-video w-full bg-[#181818] relative overflow-hidden flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                      alt={video.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    
                    {/* Dark overlay & Play icon */}
                    <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
                      <div className="h-12 w-12 rounded-full bg-[#da291c] group-hover:bg-[#b01e0a] flex items-center justify-center text-white shadow-lg transition-transform duration-300 scale-90 group-hover:scale-100">
                        <Play className="h-5 w-5 fill-white text-white ml-0.5" />
                      </div>
                    </div>
                  </div>

                  {/* Video title details */}
                  <div className="p-4 bg-[#303030]/40 group-hover:bg-[#303030]/75 transition-colors duration-300 flex items-center justify-between gap-3 flex-1">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs text-[#969696] uppercase tracking-wider">{video.type}</p>
                      <p className="text-sm font-medium text-white group-hover:text-[#da291c] transition-colors duration-200 truncate">
                        {video.name}
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#969696] group-hover:text-white" />
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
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
