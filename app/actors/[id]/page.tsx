import Link from "next/link";
import { getActorDetails, getActorMovieCredits, getImageUrl, ActorMovieCredit } from "@/lib/tmdb";
import { MovieImage } from "@/components/movie-image";
import { Header } from "@/components/header";
import { Star, Zap, Calendar, MapPin, Award, User, AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ActorPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ActorDetailPage({ params }: ActorPageProps) {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  let actor: any = null;
  let credits: ActorMovieCredit[] = [];
  let errorMsg = "";

  try {
    const [actorData, creditsData] = await Promise.all([
      getActorDetails(id),
      getActorMovieCredits(id).catch((err) => {
        console.error("Failed to load actor credits:", err);
        return { cast: [] };
      }),
    ]);
    actor = actorData;
    // Sort credits by rating/rank from highest to lowest
    credits = (creditsData.cast || []).sort((a, b) => {
      // Sort primarily by rating average, secondarily by vote count or popularity
      if (b.vote_average !== a.vote_average) {
        return b.vote_average - a.vote_average;
      }
      return b.popularity - a.popularity;
    });
  } catch (err) {
    console.error("Failed to load actor details:", err);
    errorMsg = "Không thể tải chi tiết diễn viên này. Vui lòng kiểm tra lại ID hoặc kết nối mạng.";
  }

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-[#181818] text-white flex flex-col items-center justify-center p-6 text-center space-y-4 select-none">
        <AlertCircle className="h-12 w-12 text-[#da291c]" />
        <h2 className="text-xl font-bold uppercase tracking-wider">Đã xảy ra lỗi</h2>
        <p className="text-sm text-[#969696] max-w-md">{errorMsg}</p>
        <Button asChild className="bg-[#da291c] hover:bg-[#b01e0a] text-white text-xs font-bold rounded-none uppercase tracking-[1.4px] px-6 py-3 h-auto">
          <Link href="/actors">Quay lại danh sách</Link>
        </Button>
      </div>
    );
  }

  // Format birth details
  const formatBirthInfo = (birthday: string | null, placeOfBirth: string | null) => {
    const dateStr = birthday
      ? new Date(birthday).toLocaleDateString("vi-VN", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "N/A";
    const placeStr = placeOfBirth || "N/A";
    return { dateStr, placeStr };
  };

  const birthInfo = formatBirthInfo(actor?.birthday, actor?.place_of_birth);

  return (
    <div className="min-h-screen bg-[#181818] text-white flex flex-col font-sans select-none selection:bg-[#da291c] selection:text-white">
      {/* 1. Header Navigation */}
      <Header />

      {/* 2. Actor Main Profile Section */}
      <main className="max-w-7xl mx-auto w-full px-6 md:px-12 py-10 flex-1 space-y-12">
        {/* Back Button */}
        <div>
          <Button asChild variant="outline" className="border-[#303030] text-[#969696] hover:text-white hover:border-white text-xs font-bold rounded-none uppercase tracking-[1px] h-8 px-4 transition-all">
            <Link href="/actors" className="flex items-center gap-1.5">
              <ArrowLeft className="h-3.5 w-3.5" />
              Danh sách diễn viên
            </Link>
          </Button>
        </div>

        {/* Actor Info Hero block */}
        <section className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8 md:gap-12 pb-12 border-b border-[#303030]">
          {/* Profile Picture */}
          <div className="w-full aspect-[3/4] bg-[#303030] border border-[#303030] overflow-hidden rounded-none relative">
            <MovieImage
              src={getImageUrl(actor.profile_path, "w500")}
              alt={actor.name}
              className="w-full h-full object-cover"
              fallbackSrc="https://placehold.co/500x750/303030/ffffff?text=No+Photo"
            />
          </div>

          {/* Details & Metadata */}
          <div className="space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-[-0.5px] text-white">
                {actor.name}
              </h1>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 border-t border-[#303030] bg-[#303030]/10 p-5 rounded-none border-l-2 border-l-[#da291c]">
                {/* Birthday */}
                <div className="space-y-1">
                  <span className="text-[10px] text-[#666666] uppercase tracking-wider block">Ngày sinh</span>
                  <span className="text-xs font-medium text-white tracking-[0.5px] flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#969696]" />
                    {birthInfo.dateStr}
                  </span>
                </div>

                {/* Place of birth */}
                <div className="space-y-1">
                  <span className="text-[10px] text-[#666666] uppercase tracking-wider block">Nơi sinh</span>
                  <span className="text-xs font-medium text-white tracking-[0.5px] flex items-center gap-1.5 truncate" title={birthInfo.placeStr}>
                    <MapPin className="h-3.5 w-3.5 text-[#969696]" />
                    {birthInfo.placeStr}
                  </span>
                </div>

                {/* Popularity score */}
                <div className="space-y-1">
                  <span className="text-[10px] text-[#666666] uppercase tracking-wider block">Điểm nổi tiếng</span>
                  <span className="text-xs font-bold text-white tracking-[0.5px] flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-[#969696]" />
                    {actor.popularity ? actor.popularity.toFixed(1) : "N/A"}
                  </span>
                </div>
              </div>
            </div>

            {/* Biography */}
            <div className="space-y-3">
              <h3 className="text-xs uppercase tracking-[1px] font-bold text-[#da291c]">Tiểu sử</h3>
              <p className="text-xs text-[#969696] font-light leading-relaxed max-w-4xl text-justify whitespace-pre-line">
                {actor.biography || "Không có tóm tắt tiểu sử bằng tiếng Việt cho diễn viên này."}
              </p>
            </div>
          </div>
        </section>

        {/* 3. Masonry Related Movies Section */}
        <section className="space-y-6">
          {/* Header Title */}
          <div className="flex items-center justify-between pb-3 border-b border-[#303030]">
            <h2 className="text-xs uppercase tracking-[1.4px] font-bold text-white flex items-center gap-2">
              <span className="h-2.5 w-1 bg-[#da291c]" />
              Phim đã tham gia ({credits.length})
            </h2>
            <span className="text-[10px] text-[#969696] uppercase tracking-wider">Sắp xếp theo Điểm số</span>
          </div>

          {credits.length === 0 ? (
            <p className="text-xs text-[#969696] italic">Chưa tìm thấy danh sách phim tham gia của diễn viên này.</p>
          ) : (
            /* CSS Columns Masonry Grid */
            <div className="columns-2 sm:columns-3 md:columns-4 gap-6 [column-fill:_balance]">
              {credits.map((movie) => (
                <Link
                  key={movie.id}
                  href={`/movies/${movie.id}`}
                  className="break-inside-avoid mb-6 block group bg-[#181818] border border-[#303030] overflow-hidden transition-all duration-300 hover:border-[#da291c] rounded-none"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#303030]">
                    <MovieImage
                      src={getImageUrl(movie.poster_path, "w500")}
                      alt={movie.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                      fallbackSrc="https://placehold.co/500x750/303030/ffffff?text=No+Poster"
                    />
                    {/* Rating Badge */}
                    <div className="absolute top-2 right-2 bg-[#da291c] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-md flex items-center gap-0.5">
                      <Star className="h-2.5 w-2.5 fill-white text-white" />
                      <span>{movie.vote_average ? movie.vote_average.toFixed(1) : "0.0"}</span>
                    </div>
                  </div>
                  <div className="p-4 bg-[#303030]/20 border-t border-[#303030] group-hover:bg-[#303030]/50 transition-colors duration-300 space-y-2">
                    <h3 className="text-sm font-medium text-white group-hover:text-[#da291c] transition-colors duration-200 uppercase tracking-[0.2px] line-clamp-2">
                      {movie.title}
                    </h3>
                    {movie.character && (
                      <p className="text-[11px] text-[#da291c] font-medium line-clamp-2">
                        Vai diễn: {movie.character}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-[11px] text-[#969696] pt-1.5 border-t border-[#303030]/40">
                      <span>Năm: {movie.release_date ? new Date(movie.release_date).getFullYear() : "N/A"}</span>
                      <span className="text-[9px] uppercase tracking-wider border border-[#303030] px-1 bg-[#181818]/60 text-white">TMDB</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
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
        <div className="text-[10px] text-[#666666] uppercase tracking-widest font-bold">
          Sức mạnh & Đẳng cấp
        </div>
      </footer>
    </div>
  );
}
