/**
 * POST /api/personality/generate
 * Runs the personality algorithm + calls Google Gemini for the AI report.
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  determinePersonality,
  calculateMoodSpectrum,
  generateAlterEgo,
} from "@/lib/personality";
import {
  AudioFeaturesAvg,
  GenreDNA,
  SpotifyArtist,
} from "@/types";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Load Spotify data
  const spotifyData = await prisma.spotifyData.findUnique({
    where: { userId: session.user.id },
  });

  if (!spotifyData) {
    return NextResponse.json(
      { error: "No Spotify data — run /api/spotify/analyze first" },
      { status: 404 }
    );
  }

  const audioFeatures = spotifyData.audioFeatures as AudioFeaturesAvg;
  const genreDna = spotifyData.topGenres as GenreDNA[];
  const topArtists = spotifyData.topArtists as SpotifyArtist[];

  // 1. Determine personality
  const personality = determinePersonality({
    audioFeatures,
    genreDna,
    topArtists,
    uniqueArtistCount: spotifyData.uniqueArtistCount,
    uniqueGenreCount: spotifyData.uniqueGenreCount,
    avgPopularity: spotifyData.avgPopularityScore,
  });

  // 2. Calculate mood spectrum
  const mood = calculateMoodSpectrum(audioFeatures);

  // 3. Generate alter ego
  const topGenre = genreDna[0]?.genre ?? "Music";
  const alterEgo = generateAlterEgo(personality, mood, topGenre);

  // 4. Generate AI report via OpenAI
  let aiReport = {
    whoYouAre: "",
    emotionalProfile: "",
    socialEnergy: "",
    creativityIndex: "",
    hiddenTraits: "",
    musicSuperpower: "",
    musicWeakness: "",
    idealConcert: "",
    movieCharacter: "",
    celebrityTwin: "",
    fictionalCharMatch: "",
  };

  try {
    const artistNames = topArtists
      .slice(0, 10)
      .map((a) => a.name)
      .join(", ");
    const genreList = genreDna
      .slice(0, 5)
      .map((g) => `${g.genre} (${g.percentage}%)`)
      .join(", ");

    const prompt = `You are a music personality analyst writing a deep, poetic, and insightful report for a music app called MusicDNA.

User's music data:
- Personality type: ${personality.name} — ${personality.description}
- Top genres: ${genreList}
- Top artists: ${artistNames}
- Mood scores: Happiness ${mood.happiness}%, Energy ${mood.energy}%, Confidence ${mood.confidence}%, Introspection ${mood.introspection}%, Chaos ${mood.chaos}%, Romance ${mood.romance}%
- Audio stats: Danceability ${Math.round(audioFeatures.danceability * 100)}%, Acousticness ${Math.round(audioFeatures.acousticness * 100)}%, Avg BPM ${Math.round(audioFeatures.tempo)}
- Avg popularity: ${Math.round(spotifyData.avgPopularityScore)}/100

Write a personalized music personality report. Each section should be 2-3 sentences, specific to the user's actual data, and written in a warm, insightful, slightly poetic tone — like a horoscope but actually accurate. Avoid generic statements.

Return ONLY valid JSON with these exact keys (no extra text, no markdown):
{
  "whoYouAre": "...",
  "emotionalProfile": "...",
  "socialEnergy": "...",
  "creativityIndex": "...",
  "hiddenTraits": "...",
  "musicSuperpower": "...",
  "musicWeakness": "...",
  "idealConcert": "...",
  "movieCharacter": "...",
  "celebrityTwin": "Name of a famous musician whose taste matches (just the name)",
  "fictionalCharMatch": "Name of a fictional character from a movie/show (just the name and work)"
}`;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Strip markdown code fences if Gemini wraps the JSON
    const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const parsed = JSON.parse(cleaned);
    aiReport = { ...aiReport, ...parsed };
  } catch (err) {
    console.error("OpenAI error (non-fatal):", err);
    // Fallback to template text
    aiReport = {
      whoYouAre: `Your musical identity is shaped by ${topGenre} and a deep connection to sound that goes beyond casual listening. You approach music the way others approach poetry — with intention and attention.`,
      emotionalProfile: `Your listening reveals a ${mood.happiness > 60 ? "largely optimistic" : "introspective and complex"} emotional landscape. You use music to process both joy and complexity in equal measure.`,
      socialEnergy: `Your music suggests someone who values depth over breadth in social connections. You're the type to have meaningful one-on-one conversations set to a carefully chosen soundtrack.`,
      creativityIndex: `With ${spotifyData.uniqueGenreCount} genres in your palette, your creative appetite is ${spotifyData.uniqueGenreCount > 15 ? "voracious" : "focused"}. You draw creative inspiration directly from sound.`,
      hiddenTraits: `Hidden beneath your listening patterns is a ${mood.introspection > 60 ? "deeply reflective" : "quietly adventurous"} nature that most people don't immediately see.`,
      musicSuperpower: `Your superpower is ${personality.traits[0].toLowerCase()} — you bring ${personality.traits[1].toLowerCase()} to every listening experience and every playlist you share.`,
      musicWeakness: `Your weakness is getting too attached to particular sounds. When you find something that resonates, you return to it like it owes you something.`,
      idealConcert: `The ideal concert for you is ${mood.energy > 60 ? "intimate but electric — a venue where you can feel the bass in your chest" : "seated and cinematic — where the music fills the room and the silence between notes matters as much as the notes themselves"}.`,
      movieCharacter: `If you were a movie character, you'd be the one with the perfect soundtrack — the scene that hits differently because of what's playing.`,
      celebrityTwin: personality.code === "DREAMER" ? "Bon Iver" : personality.code === "REBEL" ? "Billie Eilish" : personality.code === "EXPLORER" ? "Phoebe Bridgers" : "Frank Ocean",
      fictionalCharMatch: "Jesse Tuck from Tuck Everlasting — someone who feels time differently through music",
    };
  }

  // 5. Save to DB
  await prisma.personalityReport.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      personalityType: personality.name,
      personalityCode: personality.code,
      personalityDesc: personality.description,
      happinessScore: mood.happiness,
      energyScore: mood.energy,
      confidenceScore: mood.confidence,
      introspectionScore: mood.introspection,
      chaosScore: mood.chaos,
      romanceScore: mood.romance,
      genreDna: JSON.parse(JSON.stringify(genreDna)),
      alterEgoName: alterEgo.name,
      alterEgoDesc: alterEgo.description,
      alterEgoStrengths: alterEgo.strengths,
      alterEgoWeakness: alterEgo.weaknesses,
      alterEgoQuote: alterEgo.quote,
      whoYouAre: aiReport.whoYouAre,
      emotionalProfile: aiReport.emotionalProfile,
      socialEnergy: aiReport.socialEnergy,
      creativityIndex: aiReport.creativityIndex,
      hiddenTraits: aiReport.hiddenTraits,
      musicSuperpower: aiReport.musicSuperpower,
      musicWeakness: aiReport.musicWeakness,
      idealConcert: aiReport.idealConcert,
      movieCharacter: aiReport.movieCharacter,
      celebrityTwin: aiReport.celebrityTwin,
      fictionalCharMatch: aiReport.fictionalCharMatch,
    },
    update: {
      personalityType: personality.name,
      personalityCode: personality.code,
      personalityDesc: personality.description,
      happinessScore: mood.happiness,
      energyScore: mood.energy,
      confidenceScore: mood.confidence,
      introspectionScore: mood.introspection,
      chaosScore: mood.chaos,
      romanceScore: mood.romance,
      genreDna: JSON.parse(JSON.stringify(genreDna)),
      alterEgoName: alterEgo.name,
      alterEgoDesc: alterEgo.description,
      alterEgoStrengths: alterEgo.strengths,
      alterEgoWeakness: alterEgo.weaknesses,
      alterEgoQuote: alterEgo.quote,
      whoYouAre: aiReport.whoYouAre,
      emotionalProfile: aiReport.emotionalProfile,
      socialEnergy: aiReport.socialEnergy,
      creativityIndex: aiReport.creativityIndex,
      hiddenTraits: aiReport.hiddenTraits,
      musicSuperpower: aiReport.musicSuperpower,
      musicWeakness: aiReport.musicWeakness,
      idealConcert: aiReport.idealConcert,
      movieCharacter: aiReport.movieCharacter,
      celebrityTwin: aiReport.celebrityTwin,
      fictionalCharMatch: aiReport.fictionalCharMatch,
    },
  });

  return NextResponse.json({
    success: true,
    data: {
      personality,
      mood,
      alterEgo,
      aiReport,
      genreDna,
    },
  });
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const report = await prisma.personalityReport.findUnique({
    where: { userId: session.user.id },
  });

  const spotifyData = await prisma.spotifyData.findUnique({
    where: { userId: session.user.id },
  });

  if (!report || !spotifyData) {
    return NextResponse.json({ error: "No report found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, report, spotifyData });
}
