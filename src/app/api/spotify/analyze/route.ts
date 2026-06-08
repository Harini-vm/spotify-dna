/**
 * POST /api/spotify/analyze
 * Fetches all Spotify data for the logged-in user and stores it in DB.
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getTopArtists,
  getTopTracks,
  getRecentlyPlayed,
  getAudioFeatures,
  averageAudioFeatures,
  buildGenreDNA,
  avgPopularity,
  estimateListeningMinutes,
} from "@/lib/spotify";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const timeRange = body.timeRange ?? "medium_term";
  const accessToken = (session as Record<string, unknown>).accessToken as string;

  if (!accessToken) {
    return NextResponse.json(
      { error: "No Spotify access token" },
      { status: 401 }
    );
  }

  try {
    // 1. Fetch all Spotify data in parallel
    const [topArtists, topTracks, recentlyPlayed] = await Promise.all([
      getTopArtists(accessToken, timeRange, 50),
      getTopTracks(accessToken, timeRange, 50),
      getRecentlyPlayed(accessToken, 50),
    ]);

    // 2. Fetch audio features for top tracks
    const trackIds = topTracks.map((t) => t.id).filter(Boolean);
    const audioFeaturesRaw = await getAudioFeatures(accessToken, trackIds);
    const audioFeatures = averageAudioFeatures(audioFeaturesRaw);

    // 3. Build genre DNA
    const topGenres = buildGenreDNA(topArtists);

    // 4. Compute stats
    const totalListeningMinutes = estimateListeningMinutes(topTracks);
    const uniqueArtistCount = new Set(topArtists.map((a) => a.id)).size;
    const uniqueGenreCount = new Set(
      topArtists.flatMap((a) => a.genres)
    ).size;
    const avgPop = avgPopularity(topArtists);

    // 5. Upsert in DB
    await prisma.spotifyData.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        topArtists: JSON.parse(JSON.stringify(topArtists)),
        topTracks: JSON.parse(JSON.stringify(topTracks)),
        topGenres: JSON.parse(JSON.stringify(topGenres)),
        recentlyPlayed: JSON.parse(JSON.stringify(recentlyPlayed)),
        audioFeatures: JSON.parse(JSON.stringify(audioFeatures)),
        totalListeningMinutes,
        uniqueArtistCount,
        uniqueGenreCount,
        avgPopularityScore: avgPop,
        timeRange,
      },
      update: {
        topArtists: JSON.parse(JSON.stringify(topArtists)),
        topTracks: JSON.parse(JSON.stringify(topTracks)),
        topGenres: JSON.parse(JSON.stringify(topGenres)),
        recentlyPlayed: JSON.parse(JSON.stringify(recentlyPlayed)),
        audioFeatures: JSON.parse(JSON.stringify(audioFeatures)),
        totalListeningMinutes,
        uniqueArtistCount,
        uniqueGenreCount,
        avgPopularityScore: avgPop,
        timeRange,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        topArtists: topArtists.slice(0, 10),
        topTracks: topTracks.slice(0, 10),
        topGenres,
        audioFeatures,
        totalListeningMinutes,
        uniqueArtistCount,
        uniqueGenreCount,
        avgPopularity: avgPop,
      },
    });
  } catch (error) {
    console.error("Spotify analyze error:", error);
    return NextResponse.json(
      { error: "Failed to fetch Spotify data" },
      { status: 500 }
    );
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await prisma.spotifyData.findUnique({
    where: { userId: session.user.id },
  });

  if (!data) {
    return NextResponse.json({ error: "No data found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, data });
}
