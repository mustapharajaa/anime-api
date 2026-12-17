import { Context } from 'hono';
import config from '../config/config';
import { validationError } from '../utils/errors';
import { extractEpisodes } from '../extractor/extractEpisodes';
import { Episode } from '../types/anime';
import { axiosInstance } from '../services/axiosInstance';
import { getCache, setCache } from '../services/r2Cache';

const episodesController = async (c: Context): Promise<Episode[]> => {
  const id = c.req.param('id');

  if (!id) throw new validationError('id is required');

  const cacheKey = `episodes/${id}`;

  // 1. Check R2 cache first
  const cached = await getCache<Episode[]>(cacheKey);
  if (cached) {
    console.log(`[R2 Cache] HIT: ${cacheKey}`);
    return cached;
  }

  // 2. Cache miss — scrape from source
  const idNum = id.split('-').at(-1);
  const ajaxUrl = `/ajax/v2/episode/list/${idNum}`;

  const result = await axiosInstance(ajaxUrl, {
    headers: { Referer: `${config.baseurl}/watch/${id}` },
  });

  if (!result.success || !result.data) {
    throw new validationError(result.message || 'make sure the id is correct', {
      validIdEX: 'one-piece-100',
    });
  }

  const response = extractEpisodes(result.data);

  // 3. Save to R2 in background (non-blocking)
  setCache(cacheKey, response);

  return response;
};

export default episodesController;

