import { NextRequest, NextResponse } from "next/server";
import { getActorDetails, getActorMovieCredits } from "@/lib/tmdb";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const resolvedParams = await params;
    const id = resolvedParams.id;

    if (!id) {
      return NextResponse.json(
        { error: "Actor ID is required" },
        { status: 400 }
      );
    }

    const [details, movieCredits] = await Promise.all([
      getActorDetails(id),
      getActorMovieCredits(id),
    ]);

    return NextResponse.json({
      details,
      credits: movieCredits.cast || [],
    });
  } catch (error: any) {
    console.error("Failed to retrieve actor details from TMDB:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
