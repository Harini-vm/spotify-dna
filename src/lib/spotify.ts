/**
 * Spotify Web API client utilities
 */

import {
  SpotifyArtist,
  SpotifyTrack,
  AudioFeatures,
  AudioFeaturesAvg,
  GenreDNA,
} from "@/types";

const SPOTIFY_BASE = "https://api.spotify.com/v1";

// ─── Generic fetch wrapper ────────────────────────────────────────────────────

async function spotifyFetch<T>(
  endpoint: string,
  accessToken: string,
  params?: Record<string, string>
): Promise<T> {
  const url = new URL(`${SPOTIFY_BASE}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  }

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      `Spotify API ${res.status}: ${err?.error?.message ?? res.statusText}`
    );
  }

  return res.json();
}

// ─── Top Artists ──────────────────────────────────────────────────────────────

export async function getTopArtists(
  accessToken: string,
  timeRange: "short_term" | "medium_term" | "long_term" = "medium_term",
  limit = 50
): Promise<SpotifyArtist[]> {
  const data = await spotifyFetch<{ items: SpotifyArtist[] }>(
    "/me/top/artists",
    accessToken,
    { time_range: timeRange, limit: String(limit) }
  );
  return data.items;
}

// ─── Top Tracks ───────────────────────────────────────────────────────────────

export async function getTopTracks(
  accessToken: string,
  timeRange: "short_term" | "medium_term" | "long_term" = "medium_term",
  limit = 50
): Promise<SpotifyTrack[]> {
  const data = await spotifyFetch<{ items: SpotifyTrack[] }>(
    "/me/top/tracks",
    accessToken,
    { time_range: timeRange, limit: String(limit) }
  );
  return data.items;
}

// ─── Recently Played ──────────────────────────────────────────────────────────

export async function getRecentlyPlayed(
  accessToken: string,
  limit = 50
): Promise<SpotifyTrack[]> {
  const data = await spotifyFetch<{
    items: { track: SpotifyTrack; played_at: string }[];
  }>("/me/player/recently-played", accessToken, { limit: String(limit) });
  return data.items.map((i) => i.track);
}

// ─── Audio Features ───────────────────────────────────────────────────────────

export async function getAudioFeatures(
  accessToken: string,
  trackIds: string[]
): Promise<AudioFeatures[]> {
  if (trackIds.length === 0) return [];

  // Batch into chunks of 100
  const chunks: string[][] = [];
  for (let i = 0; i < trackIds.length; i += 100) {
    chunks.push(trackIds.slice(i, i + 100));
  }

  const results: AudioFeatures[] = [];
  for (const chunk of chunks) {
    const data = await spotifyFetch<{ audio_features: AudioFeatures[] }>(
      "/audio-features",
      accessToken,
      { ids: chunk.join(",") }
    );
    results.push(...data.audio_features.filter(Boolean));
  }

  return results;
}

// ─── Average Audio Features ───────────────────────────────────────────────────

export function averageAudioFeatures(
  features: AudioFeatures[]
): AudioFeaturesAvg {
  if (features.length === 0) {
    return {
      danceability: 0.5,
      energy: 0.5,
      valence: 0.5,
      tempo: 120,
      acousticness: 0.3,
      instrumentalness: 0.2,
      speechiness: 0.1,
      liveness: 0.15,
      loudness: -8,
      mode: 0.6,
    };
  }

  const sum = features.reduce(
    (acc, f) => ({
      danceability: acc.danceability + f.danceability,
      energy: acc.energy + f.energy,
      valence: acc.valence + f.valence,
      tempo: acc.tempo + f.tempo,
      acousticness: acc.acousticness + f.acousticness,
      instrumentalness: acc.instrumentalness + f.instrumentalness,
      speechiness: acc.speechiness + f.speechiness,
      liveness: acc.liveness + f.liveness,
      loudness: acc.loudness + f.loudness,
      mode: acc.mode + f.mode,
    }),
    {
      danceability: 0,
      energy: 0,
      valence: 0,
      tempo: 0,
      acousticness: 0,
      instrumentalness: 0,
      speechiness: 0,
      liveness: 0,
      loudness: 0,
      mode: 0,
    }
  );

  const n = features.length;
  return {
    danceability: sum.danceability / n,
    energy: sum.energy / n,
    valence: sum.valence / n,
    tempo: sum.tempo / n,
    acousticness: sum.acousticness / n,
    instrumentalness: sum.instrumentalness / n,
    speechiness: sum.speechiness / n,
    liveness: sum.liveness / n,
    loudness: sum.loudness / n,
    mode: sum.mode / n,
  };
}

// ─── Genre DNA ────────────────────────────────────────────────────────────────

const GENRE_COLORS: Record<string, string> = {
  "pop": "#FF6B6B",
  "rock": "#FF8E53",
  "indie": "#A78BFA",
  "hip-hop": "#F59E0B",
  "rap": "#EF4444",
  "r&b": "#EC4899",
  "electronic": "#06B6D4",
  "edm": "#3B82F6",
  "jazz": "#10B981",
  "classical": "#6366F1",
  "country": "#84CC16",
  "metal": "#64748B",
  "folk": "#78716C",
  "soul": "#F97316",
  "blues": "#0EA5E9",
  "latin": "#FBBF24",
  "reggae": "#22C55E",
  "ambient": "#8B5CF6",
  "alternative": "#14B8A6",
  "punk": "#F43F5E",
};

function getGenreColor(genre: string): string {
  const lower = genre.toLowerCase();
  for (const [key, color] of Object.entries(GENRE_COLORS)) {
    if (lower.includes(key)) return color;
  }
  // Generate a consistent color from genre name
  let hash = 0;
  for (let i = 0; i < genre.length; i++) {
    hash = genre.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 70%, 65%)`;
}

export function buildGenreDNA(artists: SpotifyArtist[]): GenreDNA[] {
  const genreCount: Record<string, number> = {};

  artists.forEach((artist) => {
    artist.genres.forEach((genre) => {
      genreCount[genre] = (genreCount[genre] ?? 0) + 1;
    });
  });

  const totalGenreOccurrences = Object.values(genreCount).reduce(
    (a, b) => a + b,
    0
  );

  if (totalGenreOccurrences === 0) {
    return [{ genre: "Eclectic", percentage: 100, color: "#A78BFA", count: 1 }];
  }

  const sorted = Object.entries(genreCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8);

  const topTotal = sorted.reduce((acc, [, c]) => acc + c, 0);

  return sorted.map(([genre, count]) => ({
    genre: genre
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" "),
    percentage: Math.round((count / topTotal) * 100),
    color: getGenreColor(genre),
    count,
  }));
}

// ─── Popularity Helpers ───────────────────────────────────────────────────────

export function avgPopularity(items: { popularity: number }[]): number {
  if (items.length === 0) return 0;
  return items.reduce((a, b) => a + b.popularity, 0) / items.length;
}

export function estimateListeningMinutes(tracks: SpotifyTrack[]): number {
  // Rough estimate: assume each top track was played ~10 times in the period
  const totalMs = tracks.reduce((a, t) => a + t.duration_ms * 10, 0);
  return Math.round(totalMs / 60000);
}
