# MusicDNA 🎵

> Discover your music personality, mood spectrum, alter ego, and get a deep AI-powered report — all from your Spotify listening history.

**Live App**: [musicdna.app](https://musicdna.vercel.app)

---

## Features

- **Spotify OAuth** — One-click login, secure token refresh
- **Personality Engine** — 16 archetypes determined by your real listening data
- **Genre DNA** — Animated pie + radar charts of your musical fingerprint
- **Mood Spectrum** — 6-dimensional emotional analysis from audio features
- **Alter Ego** — A fictional character that lives inside your playlists
- **AI Report** — 9-section GPT-generated personality report
- **Story Mode** — 10 Instagram-ready animated slides
- **Share Card** — One-tap PNG export for social media
- **Bonus**: Celebrity twin, fictional character match

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, Framer Motion, Recharts, shadcn/ui |
| Backend | Next.js API Routes |
| Auth | NextAuth v5 + Spotify OAuth |
| Database | PostgreSQL + Prisma |
| AI | OpenAI GPT-4o-mini |
| Export | html2canvas |
| Deploy | Vercel |

---

## Getting Started

### 1. Clone & install

```bash
git clone https://github.com/yourusername/musicdna.git
cd musicdna
npm install
```

### 2. Set up environment variables

Copy the example file and fill in your credentials:

```bash
cp .env.example .env.local
```

```env
# App
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>

# Spotify
SPOTIFY_CLIENT_ID=<from Spotify Developer Dashboard>
SPOTIFY_CLIENT_SECRET=<from Spotify Developer Dashboard>

# OpenAI
OPENAI_API_KEY=<from platform.openai.com>

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/musicdna?schema=public
```

### 3. Set up Spotify App

1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Add redirect URI: `http://localhost:3000/api/auth/callback/spotify`
4. Copy **Client ID** and **Client Secret** to `.env.local`

### 4. Set up database

```bash
# Create the database tables
npm run db:push

# Or use migrations (production recommended)
npm run db:migrate
```

### 5. Run development server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) 🚀

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── dashboard/            # Post-login analysis launcher
│   ├── results/              # Full personality report
│   ├── story/                # Instagram-style story slides
│   ├── share/                # Viral share card + PNG export
│   └── api/
│       ├── auth/[...nextauth] # NextAuth handler
│       ├── spotify/analyze    # Fetch & store Spotify data
│       ├── personality/generate # Personality algorithm + GPT report
│       └── share/export       # Track share events
├── components/
│   ├── charts/
│   │   ├── GenreDNAChart.tsx  # Pie + radar chart
│   │   └── MoodRadar.tsx      # 6-dim mood radar
│   ├── cards/
│   │   ├── PersonalityCard.tsx
│   │   └── AlterEgoCard.tsx
│   └── layout/
│       └── Providers.tsx      # SessionProvider wrapper
├── lib/
│   ├── auth.ts               # NextAuth + token refresh
│   ├── prisma.ts             # Prisma client singleton
│   ├── spotify.ts            # Spotify API utilities
│   └── personality.ts        # Personality algorithm + alter ego
├── types/
│   └── index.ts              # All TypeScript types
└── prisma/
    └── schema.prisma          # Database schema
```

---

## Deploying to Vercel

### 1. Push to GitHub

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Import to Vercel

1. Go to [vercel.com](https://vercel.com) and click **Add New Project**
2. Import your GitHub repository
3. Set the **Framework Preset** to `Next.js`

### 3. Add environment variables

In your Vercel project settings → **Environment Variables**, add all variables from `.env.example`:

- `NEXTAUTH_URL` → your production URL (e.g., `https://musicdna.vercel.app`)
- `NEXTAUTH_SECRET` → generate with `openssl rand -base64 32`
- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`
- `OPENAI_API_KEY`
- `DATABASE_URL` → use a hosted PostgreSQL (Vercel Postgres, Neon, Supabase, etc.)

### 4. Update Spotify redirect URI

In your Spotify Developer Dashboard, add:
```
https://your-production-domain.com/api/auth/callback/spotify
```

### 5. Run database migration

```bash
npx prisma migrate deploy
```

Or in Vercel CLI:
```bash
vercel env pull .env.production
npx prisma migrate deploy
```

### 6. Deploy

```bash
vercel --prod
```

---

## Personality Algorithm

The algorithm scores each of the 16 personality types based on:

- **Genre diversity** — number of unique genres / 20
- **Artist diversity** — unique artists / 30
- **Avg popularity** — lower = more underground
- **Audio features** — valence, energy, acousticness, instrumentalness, tempo
- **Genre presence** — ambient, world music, experimental, classic flags

Each personality type has a weighted scoring function. The highest score wins.

### The 16 Types

| Code | Name | Key Signal |
|------|------|-----------|
| EXPLORER | The Explorer | High diversity, low popularity |
| DREAMER | The Dreamer | Acoustic, low energy |
| REBEL | The Rebel | Very low popularity |
| ARCHIVIST | The Archivist | Jazz/blues/classical |
| NIGHT_OWL | The Night Owl | Slow tempo, high energy |
| ROMANTIC | The Romantic | High valence, acoustic |
| VISIONARY | The Visionary | High instrumentalness |
| ADVENTURER | The Adventurer | Max genre diversity |
| PHILOSOPHER | The Philosopher | High speechiness |
| MAVERICK | The Maverick | Diverse + unpredictable |
| ALCHEMIST | The Alchemist | Low pop + high diversity |
| NOSTALGIC | The Nostalgic | Low diversity (sticks to favorites) |
| TRENDSETTER | The Trendsetter | Low popularity + high discovery |
| CONNOISSEUR | The Connoisseur | Low diversity, curated |
| WANDERER | The Wanderer | World music present |
| COSMIC_LISTENER | The Cosmic Listener | Ambient + high instrumentalness |

---

## Database Schema

```
User           ─── NextAuth user
Account        ─── OAuth tokens
Session        ─── JWT sessions
SpotifyData    ─── Raw Spotify data per user
PersonalityReport ─ Full analysis result
ShareCard      ─── Share event tracking
```

---

## License

MIT

---

Built for the 8x Engineer contest: **Build a Music Personality App — Spotify-Wrapped Style Analyzer**
