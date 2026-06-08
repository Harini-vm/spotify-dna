/**
 * MusicDNA Personality Algorithm
 * Determines a user's musical personality from their Spotify data.
 */

import {
  AudioFeaturesAvg,
  GenreDNA,
  MoodSpectrum,
  PersonalityCode,
  PersonalityType,
  AlterEgo,
  SpotifyArtist,
} from "@/types";

// ─── Personality Definitions ──────────────────────────────────────────────────

export const PERSONALITY_TYPES: Record<PersonalityCode, PersonalityType> = {
  EXPLORER: {
    code: "EXPLORER",
    name: "The Explorer",
    emoji: "🧭",
    description:
      "You live on the bleeding edge of music discovery. Your playlists read like a map of undiscovered territories — new artists, new sounds, always moving forward. You're the first person your friends ask for recommendations.",
    traits: ["Discovery-driven", "Eclectic", "Trend-agnostic", "Curious"],
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
    accentColor: "#10B981",
  },
  DREAMER: {
    code: "DREAMER",
    name: "The Dreamer",
    emoji: "🌙",
    description:
      "Emotional, atmospheric, and deeply introspective. Your music creates entire worlds you can disappear into. Every song is a feeling, and you feel everything.",
    traits: ["Emotional depth", "Atmospheric", "Introspective", "Sensitive"],
    gradient: "from-violet-500 via-purple-500 to-indigo-500",
    accentColor: "#8B5CF6",
  },
  REBEL: {
    code: "REBEL",
    name: "The Rebel",
    emoji: "⚡",
    description:
      "Mainstream is a dirty word in your vocabulary. You deliberately seek out the underground, the overlooked, the deliberately strange. Your taste is a manifesto.",
    traits: ["Anti-mainstream", "Bold", "Distinctive", "Defiant"],
    gradient: "from-red-500 via-orange-500 to-yellow-500",
    accentColor: "#EF4444",
  },
  ARCHIVIST: {
    code: "ARCHIVIST",
    name: "The Archivist",
    emoji: "📻",
    description:
      "You believe the golden age of music has already passed — and you have the vinyl collection to prove it. A guardian of sonic history, you keep the classics alive.",
    traits: ["Nostalgic", "Collector", "Knowledgeable", "Devoted"],
    gradient: "from-amber-500 via-orange-400 to-yellow-400",
    accentColor: "#F59E0B",
  },
  NIGHT_OWL: {
    code: "NIGHT_OWL",
    name: "The Night Owl",
    emoji: "🦉",
    description:
      "Your best listening happens when the world goes quiet. Late-night sessions, headphones on, volume up — music is your private ritual when darkness falls.",
    traits: ["Nocturnal", "Intense", "Immersive", "Solitary"],
    gradient: "from-slate-700 via-blue-900 to-indigo-900",
    accentColor: "#6366F1",
  },
  ROMANTIC: {
    code: "ROMANTIC",
    name: "The Romantic",
    emoji: "💫",
    description:
      "Every playlist tells a love story. You feel music in your chest, and you've dedicated more songs to people than you'd care to admit. Music, for you, is the language of the heart.",
    traits: ["Emotional", "Expressive", "Connected", "Passionate"],
    gradient: "from-pink-500 via-rose-500 to-red-400",
    accentColor: "#EC4899",
  },
  VISIONARY: {
    code: "VISIONARY",
    name: "The Visionary",
    emoji: "🔭",
    description:
      "Experimental, boundary-pushing, genre-defying. You see music as an art form that should constantly evolve. When people say 'what even is this?' — you take it as a compliment.",
    traits: ["Experimental", "Forward-thinking", "Avant-garde", "Creative"],
    gradient: "from-fuchsia-500 via-purple-500 to-violet-600",
    accentColor: "#D946EF",
  },
  ADVENTURER: {
    code: "ADVENTURER",
    name: "The Adventurer",
    emoji: "🌍",
    description:
      "Your music library is a world tour. Pop, jazz, K-pop, Afrobeats, metal — you've been there, done that, added it to the playlist. Diversity is your superpower.",
    traits: ["Diverse", "Open-minded", "Curious", "Fearless"],
    gradient: "from-sky-500 via-blue-500 to-indigo-500",
    accentColor: "#0EA5E9",
  },
  PHILOSOPHER: {
    code: "PHILOSOPHER",
    name: "The Philosopher",
    emoji: "📖",
    description:
      "Lyrics matter deeply to you. You can quote verse-by-verse from your favorite songs, and you've built entire worldviews from what artists say between the beats.",
    traits: ["Lyric-focused", "Intellectual", "Thoughtful", "Analytical"],
    gradient: "from-teal-500 via-emerald-500 to-green-500",
    accentColor: "#14B8A6",
  },
  MAVERICK: {
    code: "MAVERICK",
    name: "The Maverick",
    emoji: "🎲",
    description:
      "Your music taste defies categorization. Classical on Monday, trap on Tuesday, bossa nova on Wednesday. You refuse to be defined — and your Spotify history proves it.",
    traits: ["Unpredictable", "Unique", "Independent", "Versatile"],
    gradient: "from-lime-500 via-green-500 to-teal-500",
    accentColor: "#84CC16",
  },
  ALCHEMIST: {
    code: "ALCHEMIST",
    name: "The Alchemist",
    emoji: "⚗️",
    description:
      "You have an uncanny ability to find gold in the most unexpected places. That obscure B-side from 2007? You discovered it. The underground act that went platinum? You called it.",
    traits: ["Curator", "Instinctive", "Prescient", "Taste-maker"],
    gradient: "from-yellow-400 via-amber-500 to-orange-500",
    accentColor: "#EAB308",
  },
  NOSTALGIC: {
    code: "NOSTALGIC",
    name: "The Nostalgic",
    emoji: "⏳",
    description:
      "Some songs never get old. You return to your favorites again and again like old friends. Music is memory, and you treasure both.",
    traits: ["Devoted", "Sentimental", "Loyal", "Comfort-seeking"],
    gradient: "from-rose-400 via-pink-400 to-fuchsia-400",
    accentColor: "#FB7185",
  },
  TRENDSETTER: {
    code: "TRENDSETTER",
    name: "The Trendsetter",
    emoji: "🚀",
    description:
      "You've been listening to tomorrow's biggest artists since last year. Your friends call you a prophet; you just call it having good ears.",
    traits: ["Early adopter", "Visionary", "Influential", "Pioneering"],
    gradient: "from-orange-500 via-pink-500 to-red-500",
    accentColor: "#F97316",
  },
  CONNOISSEUR: {
    code: "CONNOISSEUR",
    name: "The Connoisseur",
    emoji: "🎩",
    description:
      "Quality over quantity, always. Your playlist might be shorter than others, but every single track has been curated with surgical precision. You have impeccable taste.",
    traits: ["Selective", "Refined", "Meticulous", "Sophisticated"],
    gradient: "from-neutral-600 via-slate-500 to-zinc-600",
    accentColor: "#71717A",
  },
  WANDERER: {
    code: "WANDERER",
    name: "The Wanderer",
    emoji: "🌐",
    description:
      "Bossa nova from Brazil, K-indie from Seoul, Afrobeats from Lagos — you let music be your passport. World music isn't a genre to you; it's a lifestyle.",
    traits: ["Global", "Culturally curious", "Adventurous", "Worldly"],
    gradient: "from-cyan-500 via-teal-500 to-emerald-500",
    accentColor: "#06B6D4",
  },
  COSMIC_LISTENER: {
    code: "COSMIC_LISTENER",
    name: "The Cosmic Listener",
    emoji: "✨",
    description:
      "Ambient, ethereal, transcendent. Your music sounds like it comes from another dimension, and honestly, it might. You listen not just with your ears but with your entire being.",
    traits: ["Ethereal", "Meditative", "Transcendent", "Spiritual"],
    gradient: "from-violet-600 via-indigo-500 to-purple-600",
    accentColor: "#7C3AED",
  },
};

// ─── Scoring Functions ────────────────────────────────────────────────────────

interface ScoringInput {
  audioFeatures: AudioFeaturesAvg;
  genreDna: GenreDNA[];
  topArtists: SpotifyArtist[];
  uniqueArtistCount: number;
  uniqueGenreCount: number;
  avgPopularity: number;
}

function scorePersonality(
  input: ScoringInput
): Record<PersonalityCode, number> {
  const { audioFeatures: af, genreDna, uniqueArtistCount, uniqueGenreCount, avgPopularity } = input;

  const scores: Record<PersonalityCode, number> = {
    EXPLORER: 0,
    DREAMER: 0,
    REBEL: 0,
    ARCHIVIST: 0,
    NIGHT_OWL: 0,
    ROMANTIC: 0,
    VISIONARY: 0,
    ADVENTURER: 0,
    PHILOSOPHER: 0,
    MAVERICK: 0,
    ALCHEMIST: 0,
    NOSTALGIC: 0,
    TRENDSETTER: 0,
    CONNOISSEUR: 0,
    WANDERER: 0,
    COSMIC_LISTENER: 0,
  };

  // Genre diversity
  const genreDiversity = Math.min(uniqueGenreCount / 20, 1); // 0-1
  const artistDiversity = Math.min(uniqueArtistCount / 30, 1); // 0-1
  const popularityNorm = avgPopularity / 100; // 0-1 (higher = more mainstream)

  // Check genres
  const genreNames = genreDna.map((g) => g.genre.toLowerCase());
  const hasAmbient = genreNames.some(
    (g) => g.includes("ambient") || g.includes("ethereal") || g.includes("dream")
  );
  const hasWorld = genreNames.some(
    (g) =>
      g.includes("latin") ||
      g.includes("afro") ||
      g.includes("k-pop") ||
      g.includes("bossa") ||
      g.includes("world") ||
      g.includes("reggae")
  );
  const hasExperimental = genreNames.some(
    (g) => g.includes("experimental") || g.includes("avant") || g.includes("noise")
  );
  const hasClassics = genreNames.some(
    (g) =>
      g.includes("classic") ||
      g.includes("jazz") ||
      g.includes("blues") ||
      g.includes("soul") ||
      g.includes("motown")
  );

  // EXPLORER: high discovery, low avg popularity, high diversity
  scores.EXPLORER +=
    (1 - popularityNorm) * 30 + genreDiversity * 20 + artistDiversity * 20;

  // DREAMER: high acousticness, low energy, high introspection
  scores.DREAMER +=
    af.acousticness * 30 +
    (1 - af.energy) * 20 +
    (1 - af.valence) * 0.5 * 20 +
    (hasAmbient ? 30 : 0);

  // REBEL: very low popularity
  scores.REBEL +=
    (1 - popularityNorm) * 40 + (af.energy > 0.7 ? 20 : 0);

  // ARCHIVIST: older music, jazz/blues, low popularity
  scores.ARCHIVIST += hasClassics ? 40 : 0;
  scores.ARCHIVIST += af.acousticness * 20 + (1 - popularityNorm) * 20;

  // NIGHT_OWL: slow tempo, high energy but low valence
  scores.NIGHT_OWL +=
    (af.tempo < 100 ? 20 : 0) +
    af.energy * 15 +
    (1 - af.valence) * 20 +
    (af.instrumentalness > 0.5 ? 15 : 0);

  // ROMANTIC: high valence, high acousticness, low energy
  scores.ROMANTIC +=
    af.valence * 25 + af.acousticness * 20 + (1 - af.energy) * 15 + af.mode * 10;

  // VISIONARY: high instrumentalness, experimental genres
  scores.VISIONARY +=
    af.instrumentalness * 30 +
    (hasExperimental ? 40 : 0) +
    genreDiversity * 10;

  // ADVENTURER: very high genre diversity
  scores.ADVENTURER +=
    genreDiversity * 35 + artistDiversity * 25 + (hasWorld ? 20 : 0);

  // PHILOSOPHER: high speechiness
  scores.PHILOSOPHER += af.speechiness * 40 + (1 - af.instrumentalness) * 20;

  // MAVERICK: high genre diversity + unpredictable mix
  scores.MAVERICK +=
    genreDiversity * 20 + (1 - Math.abs(0.5 - popularityNorm)) * 20 + artistDiversity * 20;

  // ALCHEMIST: low popularity but high diversity (hidden gems)
  scores.ALCHEMIST +=
    (1 - popularityNorm) * 25 + genreDiversity * 25 + artistDiversity * 15;

  // NOSTALGIC: low diversity (sticks to favorites), high replay indicators
  scores.NOSTALGIC +=
    (1 - genreDiversity) * 30 + (1 - artistDiversity) * 20 + hasClassics ? 10 : 0;

  // TRENDSETTER: low popularity, high discovery
  scores.TRENDSETTER +=
    (1 - popularityNorm) * 35 + artistDiversity * 20;

  // CONNOISSEUR: low diversity (curated), high avg quality
  scores.CONNOISSEUR +=
    (1 - genreDiversity) * 20 +
    (1 - artistDiversity) * 20 +
    popularityNorm * 10;

  // WANDERER: world music presence
  scores.WANDERER += hasWorld ? 50 : 0;
  scores.WANDERER += genreDiversity * 25;

  // COSMIC_LISTENER: ambient, high instrumentalness, low energy
  scores.COSMIC_LISTENER +=
    (hasAmbient ? 50 : 0) +
    af.instrumentalness * 20 +
    (1 - af.energy) * 15;

  return scores;
}

export function determinePersonality(input: ScoringInput): PersonalityType {
  const scores = scorePersonality(input);
  const winner = Object.entries(scores).sort(
    ([, a], [, b]) => b - a
  )[0][0] as PersonalityCode;
  return PERSONALITY_TYPES[winner];
}

// ─── Mood Spectrum ────────────────────────────────────────────────────────────

export function calculateMoodSpectrum(af: AudioFeaturesAvg): MoodSpectrum {
  return {
    happiness: Math.round(af.valence * 100),
    energy: Math.round(af.energy * 100),
    confidence: Math.round(
      (af.energy * 0.4 + af.danceability * 0.4 + (1 - af.acousticness) * 0.2) * 100
    ),
    introspection: Math.round(
      ((1 - af.energy) * 0.3 +
        af.acousticness * 0.4 +
        af.instrumentalness * 0.3) *
        100
    ),
    chaos: Math.round(
      (af.energy * 0.3 +
        (1 - af.valence) * 0.3 +
        Math.abs(af.tempo - 120) / 120 * 0.4) *
        100
    ),
    romance: Math.round(
      (af.valence * 0.3 + af.acousticness * 0.3 + af.mode * 0.4) * 100
    ),
  };
}

// ─── Alter Ego Generator ──────────────────────────────────────────────────────

const ALTER_EGO_TEMPLATES = [
  {
    namePrefix: ["The Midnight", "The Neon", "The Velvet", "The Cosmic"],
    nameSuffix: ["Astronaut", "Wanderer", "Dreamer", "Architect", "Pilgrim"],
    gradient: "from-indigo-900 via-purple-900 to-violet-900",
  },
  {
    namePrefix: ["The Golden", "The Electric", "The Crimson"],
    nameSuffix: ["Phoenix", "Alchemist", "Maverick", "Pioneer"],
    gradient: "from-amber-900 via-orange-800 to-red-900",
  },
  {
    namePrefix: ["The Sonic", "The Quantum", "The Ethereal"],
    nameSuffix: ["Prophet", "Nomad", "Cipher", "Sage"],
    gradient: "from-emerald-900 via-teal-900 to-cyan-900",
  },
];

export function generateAlterEgo(
  personality: PersonalityType,
  mood: MoodSpectrum,
  topGenre: string
): AlterEgo {
  const template =
    ALTER_EGO_TEMPLATES[
      Math.floor(
        (mood.happiness + mood.energy + mood.introspection) / 3 /
          100 *
          ALTER_EGO_TEMPLATES.length
      )
    ] ?? ALTER_EGO_TEMPLATES[0];

  const prefixIdx =
    Math.floor(mood.energy / 100 * template.namePrefix.length) %
    template.namePrefix.length;
  const suffixIdx =
    Math.floor(mood.introspection / 100 * template.nameSuffix.length) %
    template.nameSuffix.length;

  const name = `${template.namePrefix[prefixIdx]} ${template.nameSuffix[suffixIdx]}`;

  const descriptions: Record<PersonalityCode, string> = {
    EXPLORER: `You wander through sonic landscapes no map can chart. Every song is a new country. Your playlists are dispatch notes from the frontier — filed at odd hours, addressed to no one in particular.`,
    DREAMER: `You collect emotions the way others collect objects. Your playlists feel like cinematic journeys through neon cities at 2 AM — beautiful, melancholic, and impossible to describe to anyone who wasn't there.`,
    REBEL: `You move against the current on principle. The louder the consensus, the quieter your interest. Your taste is an act of defiance wrapped in a playlist.`,
    ARCHIVIST: `You're a guardian of sonic history. You believe the future is built on foundations others have forgotten — and your collection is the proof.`,
    NIGHT_OWL: `You come alive when the world goes dark. Your music is nocturnal by nature — made for empty streets and quiet thoughts and the specific loneliness of 3 AM.`,
    ROMANTIC: `You believe music is the one language that tells the truth about love. Every track is a letter to someone, or from someone, or about someone you'll never quite forget.`,
    VISIONARY: `You hear sounds that haven't been invented yet. You live five albums ahead of everyone else and you're perfectly comfortable listening alone.`,
    ADVENTURER: `You have no musical homeland — only destinations. Your taste is a passport with too many stamps to count, and you wouldn't have it any other way.`,
    PHILOSOPHER: `You believe lyrics are the highest form of human expression. Every song is a thesis, and you've written the dissertation in your head.`,
    MAVERICK: `You refuse to be defined by genre or decade or scene. You are the playlist, and the playlist defies explanation.`,
    ALCHEMIST: `You have a gift for finding gold where others see noise. Niche is not a limitation — it's a treasure map.`,
    NOSTALGIC: `Some songs never leave you. You return to them like coordinates on a map of who you once were — and who you still, quietly, are.`,
    TRENDSETTER: `You've been living in the future for years. The artists blowing up right now? You've had them on repeat since last year.`,
    CONNOISSEUR: `You curate, you don't collect. Every track earns its place. Your playlist is small but devastating.`,
    WANDERER: `Music is your passport and culture is your currency. You've built a world from the songs that cross every border.`,
    COSMIC_LISTENER: `You listen with dimensions others can't access. Your music exists somewhere between silence and the sublime — and you live there.`,
  };

  const strengthMap: Record<PersonalityCode, string[]> = {
    EXPLORER: ["Discovering talent early", "Unbiased sonic palette", "Infinite curiosity"],
    DREAMER: ["Emotional intelligence", "Deep aesthetic sensitivity", "Finding beauty in sadness"],
    REBEL: ["Authentic taste", "Resistance to hype", "Cultural independence"],
    ARCHIVIST: ["Deep music knowledge", "Preservation instinct", "Appreciation of craft"],
    NIGHT_OWL: ["Deep listening", "Atmospheric awareness", "Intensity of focus"],
    ROMANTIC: ["Emotional connection", "Storytelling through songs", "Empathy"],
    VISIONARY: ["Avant-garde instinct", "Creative risk-taking", "Genre fluency"],
    ADVENTURER: ["Cultural openness", "Fearless exploration", "Bridging worlds"],
    PHILOSOPHER: ["Lyrical memory", "Meaning-making", "Depth of understanding"],
    MAVERICK: ["Unpredictability", "Freedom from trends", "Eclectic range"],
    ALCHEMIST: ["Finding hidden gems", "Taste-making", "Transformative curation"],
    NOSTALGIC: ["Loyalty", "Emotional memory", "Deep familiarity"],
    TRENDSETTER: ["Prescience", "Early adoption", "Cultural influence"],
    CONNOISSEUR: ["Surgical precision", "Quality over quantity", "Impeccable standards"],
    WANDERER: ["Global fluency", "Cultural bridges", "Musical diplomacy"],
    COSMIC_LISTENER: ["Transcendent awareness", "Meditative depth", "Frequency sensitivity"],
  };

  const weaknessMap: Record<PersonalityCode, string[]> = {
    EXPLORER: ["Never fully settling on favorites", "Playlist chaos"],
    DREAMER: ["Getting lost in feelings", "Overthinking lyrics"],
    REBEL: ["Dismissing genuinely good popular music", "Musical contrarianism"],
    ARCHIVIST: ["Resistance to new sounds", "Living in the past"],
    NIGHT_OWL: ["Inability to share taste in daylight hours", "Social listening struggles"],
    ROMANTIC: ["Over-attaching songs to people", "Musical heartbreak"],
    VISIONARY: ["Alienating casual listeners", "Experimental overload"],
    ADVENTURER: ["No anchor point", "Too much variety for focus"],
    PHILOSOPHER: ["Getting too deep on casual listening nights", "Overanalyzing"],
    MAVERICK: ["Inconsistency", "Hard to share playlists with"],
    ALCHEMIST: ["Hoarding undiscovered artists", "Never celebrating a mainstream win"],
    NOSTALGIC: ["Resistance to new music", "Living in sonic amber"],
    TRENDSETTER: ["Being misunderstood before the trend catches up", "Loneliness in taste"],
    CONNOISSEUR: ["Musical snobbery risk", "Small playlist syndrome"],
    WANDERER: ["No consistent mood", "Difficulty with focused listening sessions"],
    COSMIC_LISTENER: ["Inaccessibility to mainstream", "Described as 'weird' by others"],
  };

  const quotes: Record<PersonalityCode, string> = {
    EXPLORER: `"The best song I've ever heard is the one I haven't found yet."`,
    DREAMER: `"Music doesn't describe feelings — it is the feeling."`,
    REBEL: `"If everyone likes it, that's actually a warning sign."`,
    ARCHIVIST: `"The classics are classics because they were once the future too."`,
    NIGHT_OWL: `"The best music sounds different after midnight."`,
    ROMANTIC: `"Every song is a love letter to someone who may never hear it."`,
    VISIONARY: `"The future of music hasn't been invented yet — I'm just warming up."`,
    ADVENTURER: `"My playlist has no passport control."`,
    PHILOSOPHER: `"Tell me what you listen to and I'll tell you what you believe."`,
    MAVERICK: `"I don't have a genre. I have a frequency."`,
    ALCHEMIST: `"Niche today, mainstream tomorrow. You're welcome."`,
    NOSTALGIC: `"Some songs don't get old. They just get more true."`,
    TRENDSETTER: `"You'll know this artist in six months. I've known them for two years."`,
    CONNOISSEUR: `"I don't have a long playlist. I have a perfect one."`,
    WANDERER: `"Music is the only language with no borders."`,
    COSMIC_LISTENER: `"I don't listen to music. I dissolve into it."`,
  };

  return {
    name,
    description: descriptions[personality.code],
    strengths: strengthMap[personality.code],
    weaknesses: weaknessMap[personality.code],
    quote: quotes[personality.code],
    gradient: template.gradient,
  };
}
