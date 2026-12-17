# anime-api

Standalone Anime REST API built with **Hono**, **TypeScript**, and **Cheerio**.

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables (Optional)
Copy `.env.example` to `.env` if you need custom settings:

```env
PORT=5000
# Optional SOCKS5 proxy (e.g. local Cloudflare WARP)
SCRAPER_PROXY=socks5://127.0.0.1:40000

# Optional Cloudflare R2 cache
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=anime-api-cache
```

### 3. Run the API
```bash
# Development (watch mode)
npm run dev

# Production
npm start
```

The API starts on `http://localhost:5000` (or the configured `PORT`).

## Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | API metadata and endpoint index |
| `GET` | `/ping` | Health check |
| `GET` | `/api/v2/home` | Homepage spotlight, trending, latest episodes, top 10, genres |
| `GET` | `/api/v2/anime/:id` | Anime detail page info |
| `GET` | `/api/v2/episodes/:id` | Episode list for an anime |
| `GET` | `/api/v2/watch/:id` | Episode watch details and servers |
| `GET` | `/api/v2/animes/:query/:category?` | Category listings (`subbed-anime`, `dubbed-anime`, `most-popular`, `genre/:name`, `az-list/:letter`, etc.) |
| `GET` | `/api/v2/search?keyword=...&page=1` | Search anime by keyword |
| `GET` | `/api/v2/suggestion?keyword=...` | Live search suggestions |
| `GET` | `/api/v2/filter` | Filter anime by type, status, genre, season, etc. |
| `GET` | `/api/v2/filter/options` | Available filter options |
| `GET` | `/api/v2/genres` | All genres |
| `GET` | `/api/v2/top-search` | Top searched terms |
| `GET` | `/api/v2/schedules?date=YYYY-MM-DD` | Release schedules |
| `GET` | `/api/v2/schedule/next/:id` | Next episode schedule for an anime |
| `GET` | `/api/v2/characters/:id` | Characters list for an anime |
| `GET` | `/api/v2/character/:id` | Character details |
| `GET` | `/api/v2/news` | Anime news |
| `GET` | `/api/v2/random` | Random anime |
| `GET` | `/api/v2/sitemap?file=sitemap.xml&domain=example.com` | Rewritten XML sitemap |

## Scripts

```bash
npm run dev         # Start dev server with watch
npm start           # Start production server
npm run type-check  # Run TypeScript check
npm test            # Run Vitest suite
```

## License

MIT — see [LICENSE](./LICENSE).
