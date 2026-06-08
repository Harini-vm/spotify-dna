// ─── Spotify Types ────────────────────────────────────────────────────────────

export interface SpotifyArtist {
  id: string;
  name: string;
  genres: string[];
  popularity: number;
  images: { url: string; width: number; height: number }[];
  external_urls: { spotify: string };
  followers?: { total: number };
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: { id: string; name: string }[];
  album: {
    id: string;
    name: string;
    images: { url: string; width: number; height: number }[];
    release_date: string;
  };
  popularity: number;
  duration_ms: number;
  external_urls: { spotify: string };
  preview_url: string | null;
}

export interface AudioFeatures {
  id: string;
  danceability: number;    // 0-1
  energy: number;          // 0-1
  key: number;             // 0-11
  loudness: number;        // dB
  mode: number;            // 0=minor, 1=major
  speechiness: number;     // 0-1
  acousticness: number;    // 0-1
  instrumentalness: number;// 0-1
  liveness: number;        // 0-1
  valence: number;         // 0-1 (happiness)
  tempo: number;           // BPM
  time_signature: number;
}

export interface AudioFeaturesAvg {
  danceability: number;
  energy: number;
  valence: number;
  tempo: number;
  acousticness: number;
  instrumentalness: number;
  speechiness: number;
  liveness: number;
  loudness: number;
  mode: number;
}

export interface GenreDNA {
  genre: string;
  percentage: number;
  color: string;
  count: number;
}

export interface MoodSpectrum {
  happiness: number;
  energy: number;
  confidence: number;
  introspection: number;
  chaos: number;
  romance: number;
}

// ─── Personality Types ────────────────────────────────────────────────────────

export type PersonalityCode =
  | "EXPLORER"
  | "DREAMER"
  | "REBEL"
  | "ARCHIVIST"
  | "NIGHT_OWL"
  | "ROMANTIC"
  | "VISIONARY"
  | "ADVENTURER"
  | "PHILOSOPHER"
  | "MAVERICK"
  | "ALCHEMIST"
  | "NOSTALGIC"
  | "TRENDSETTER"
  | "CONNOISSEUR"
  | "WANDERER"
  | "COSMIC_LISTENER";

export interface PersonalityType {
  code: PersonalityCode;
  name: string;
  emoji: string;
  description: string;
  traits: string[];
  gradient: string;
  accentColor: string;
}

// ─── Alter Ego ────────────────────────────────────────────────────────────────

export interface AlterEgo {
  name: string;
  description: string;
  strengths: string[];
  weaknesses: string[];
  quote: string;
  gradient: string;
}

// ─── Full Report ──────────────────────────────────────────────────────────────

export interface PersonalityReport {
  personalityType: PersonalityType;
  moodSpectrum: MoodSpectrum;
  genreDna: GenreDNA[];
  alterEgo: AlterEgo;
  aiReport: {
    whoYouAre: string;
    emotionalProfile: string;
    socialEnergy: string;
    creativityIndex: string;
    hiddenTraits: string;
    musicSuperpower: string;
    musicWeakness: string;
    idealConcert: string;
    movieCharacter: string;
  };
  stats: {
    topArtist: SpotifyArtist;
    topTrack: SpotifyTrack;
    topGenre: string;
    totalMinutes: number;
    uniqueArtists: number;
    uniqueGenres: number;
    avgPopularity: number;
  };
  bonus?: {
    celebrityTwin?: string;
    fictionalCharMatch?: string;
  };
}

// ─── Story Slide ──────────────────────────────────────────────────────────────

export interface StorySlide {
  id: number;
  type:
    | "welcome"
    | "top_artist"
    | "top_song"
    | "listening_hours"
    | "genre_dna"
    | "mood_analysis"
    | "personality"
    | "alter_ego"
    | "hidden_trait"
    | "summary";
  title: string;
  subtitle?: string;
  gradient: string;
  data?: Record<string, unknown>;
}

// ─── Session Types ────────────────────────────────────────────────────────────

export interface ExtendedSession {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
  accessToken?: string;
  refreshToken?: string;
  expires: string;
}
