import { Hono, Context } from 'hono';
import { cors } from 'hono/cors';
import apiRoutes from './routes/routes';
import { AppError } from './utils/errors';
import { fail } from './utils/response';
import { logger } from 'hono/logger';
import config from './config/config';

const app = new Hono();
const origins = config.origin.includes(',')
  ? config.origin.split(',').map(o => o.trim())
  : config.origin === '*'
    ? '*'
    : [config.origin];

app.use(
  '*',
  cors({
    origin: origins,
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposeHeaders: ['Content-Length', 'X-Request-Id'],
    maxAge: 600,
    credentials: true,
  })
);

if (!config.isProduction || config.enableLogging) {
  app.use('/api/v2/*', logger());
}

app.get('/', (c: Context) => {
  return c.json({
    name: 'anime-api',
    status: 'ok',
    version: '1.0.0',
    endpoints: {
      health: '/ping',
      home: '/api/v2/home',
      anime: '/api/v2/anime/:id',
      episodes: '/api/v2/episodes/:id',
      watch: '/api/v2/watch/:id',
      list: '/api/v2/animes/:query/:category?',
      search: '/api/v2/search?keyword=:q',
      suggestion: '/api/v2/suggestion?keyword=:q',
      filter: '/api/v2/filter',
      filterOptions: '/api/v2/filter/options',
      genres: '/api/v2/genres',
      topSearch: '/api/v2/top-search',
      schedules: '/api/v2/schedules',
      nextSchedule: '/api/v2/schedule/next/:id',
      characters: '/api/v2/characters/:id',
      character: '/api/v2/character/:id',
      news: '/api/v2/news',
      random: '/api/v2/random',
      sitemap: '/api/v2/sitemap?file=sitemap.xml&domain=example.com',
    },
  });
});

app.get('/ping', (c: Context) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

app.get('/favicon.ico', (c: Context) => {
  return c.body(null, 204);
});

app.route('/api/v2', apiRoutes);
app.onError((err, c) => {
  if (err instanceof AppError) {
    return fail(c, err.message, err.statusCode, err.details);
  }

  console.error('Unexpected Error:', err.message);
  if (!config.isProduction) {
    console.error('Stack:', err.stack);
  }

  return fail(c, 'Internal server error', 500);
});

app.notFound((c: Context) => {
  return fail(c, 'Route not found', 404);
});

export default app;
