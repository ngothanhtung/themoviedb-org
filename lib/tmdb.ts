const TMDB_API_URL = "https://api.themoviedb.org/3";

// Helper to extract the TMDB API key from process.env
function getApiKey(): string {
  const rawKey = process.env.API_KEY || "";
  // Strip any accidental 'api_key=' or 'api_key' prefix, quotes, and whitespace
  return rawKey
    .replace(/^api_key[:=]?/, "")
    .replace(/['"]/g, "")
    .trim();
}

export interface Movie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids?: number[];
  popularity: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface MovieDetails extends Movie {
  genres: Genre[];
  runtime: number;
  tagline: string | null;
  status: string;
  budget: number;
  revenue: number;
  original_language: string;
  videos?: {
    results: Video[];
  };
  credits?: {
    cast: CastMember[];
  };
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface CastMember {
  id: number;
  name: string;
  original_name: string;
  character: string;
  profile_path: string | null;
  popularity: number;
  order: number;
}

export interface ActorDetails {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  profile_path: string | null;
  popularity: number;
}

export interface ActorMovieCredit {
  id: number;
  title: string;
  character: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  poster_path: string | null;
  popularity: number;
}

export interface PopularActor {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  popularity: number;
  known_for: Movie[];
}

// Low-level fetcher
async function fetchTMDB<T>(
  endpoint: string,
  params: Record<string, string> = {},
  language = "vi-VN"
): Promise<T> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("TMDB API Key is missing. Please check your .env.local file.");
  }

  const queryParams = new URLSearchParams({
    api_key: apiKey,
    language,
    ...params,
  });

  const url = `${TMDB_API_URL}${endpoint}?${queryParams.toString()}`;
  
  // Revalidate cache every 1 hour (3600s)
  const res = await fetch(url, {
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    // If the language is vi-VN and we get a fail or if we want an English fallback,
    // let's retry in en-US in case the endpoint fails on vi-VN (though rare)
    if (language === "vi-VN") {
      return fetchTMDB<T>(endpoint, params, "en-US");
    }
    throw new Error(`TMDB API call failed: ${res.statusText} (${res.status})`);
  }

  return res.json() as Promise<T>;
}

// TMDB API Endpoints
export async function getMovies(
  type: "popular" | "trending" | "now_playing" | "upcoming",
  page = 1,
  language = "vi-VN"
): Promise<{ results: Movie[]; total_pages: number; page: number }> {
  let endpoint = "";
  switch (type) {
    case "popular":
      endpoint = "/movie/popular";
      break;
    case "trending":
      endpoint = "/trending/movie/day";
      break;
    case "now_playing":
      endpoint = "/movie/now_playing";
      break;
    case "upcoming":
      endpoint = "/movie/upcoming";
      break;
  }
  return fetchTMDB<{ results: Movie[]; total_pages: number; page: number }>(
    endpoint,
    { page: String(page) },
    language
  );
}

export async function searchMovies(
  query: string,
  page = 1,
  language = "vi-VN"
): Promise<{ results: Movie[]; total_pages: number; page: number }> {
  return fetchTMDB<{ results: Movie[]; total_pages: number; page: number }>(
    "/search/movie",
    { query, page: String(page) },
    language
  );
}

export async function getMovieDetails(
  id: string,
  language = "vi-VN"
): Promise<MovieDetails> {
  return fetchTMDB<MovieDetails>(
    `/movie/${id}`,
    { append_to_response: "videos,credits" },
    language
  );
}

export async function getMovieVideos(
  id: string,
  language = "en-US"
): Promise<{ results: Video[] }> {
  return fetchTMDB<{ results: Video[] }>(
    `/movie/${id}/videos`,
    {},
    language
  );
}

export async function getSimilarMovies(
  id: string,
  language = "vi-VN"
): Promise<{ results: Movie[] }> {
  return fetchTMDB<{ results: Movie[] }>(
    `/movie/${id}/similar`,
    {},
    language
  );
}

export async function getActorDetails(
  personId: string,
  language = "vi-VN"
): Promise<ActorDetails> {
  return fetchTMDB<ActorDetails>(`/person/${personId}`, {}, language);
}

export async function getActorMovieCredits(
  personId: string,
  language = "vi-VN"
): Promise<{ cast: ActorMovieCredit[] }> {
  return fetchTMDB<{ cast: ActorMovieCredit[] }>(
    `/person/${personId}/movie_credits`,
    {},
    language
  );
}

export async function getPopularActors(
  page = 1,
  language = "vi-VN"
): Promise<{ results: PopularActor[]; total_pages: number; total_results: number }> {
  return fetchTMDB<{ results: PopularActor[]; total_pages: number; total_results: number }>(
    `/person/popular`,
    { page: String(page) },
    language
  );
}

export function getImageUrl(path: string | null, size: "w185" | "w500" | "w780" | "original" = "w500"): string {
  if (!path) return "https://placehold.co/500x750/303030/ffffff?text=No+Image";
  return `https://image.tmdb.org/t/p/${size}${path}`;
}
