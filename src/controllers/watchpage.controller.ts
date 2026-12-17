import { Context } from 'hono';
import config from '../config/config';
import { validationError } from '../utils/errors';
import { extractWatchpage } from '../extractor/extractWatchpage';
import { WatchAnime } from '../types/anime';
import { axiosInstance } from '../services/axiosInstance';
import { getCache, setCache } from '../services/r2Cache';

const watchpageController = async (c: Context): Promise<WatchAnime> => {
  const id = c.req.param('id');

  if (!id) throw new validationError('id is required');

  const cacheKey = `watch/${id}`;

  // 1. Check R2 cache first
  const cached = await getCache<WatchAnime>(cacheKey);
  if (cached) {
    console.log(`[R2 Cache] HIT: ${cacheKey}`);
    return cached;
  }

  // 2. Cache miss — scrape from source
  const result = await axiosInstance(`/${id}`);

  if (!result.success || !result.data) {
    throw new validationError(result.message || 'make sure the id is correct');
  }

  const response = extractWatchpage(result.data);

  // Decode the data-hash server URLs directly in the backend
  response.servers = response.servers.map((server) => {
    if (server.hash) {
      try {
        server.hash = Buffer.from(server.hash, 'base64').toString('utf-8');
        if (server.hash.startsWith('"') && server.hash.endsWith('"')) {
          server.hash = server.hash.slice(1, -1);
        }
      } catch (e) {
        // ignore
      }
    }
    return server;
  });

  // 3. Save to R2 in background (non-blocking)
  setCache(cacheKey, response);

  return response;
};

export default watchpageController;

