import { Context } from 'hono';
import { extractDetailpage } from '../extractor/extractDetailpage';
import { axiosInstance } from '../services/axiosInstance';
import { validationError } from '../utils/errors';
import { DetailAnime } from '../types/anime';
import { getCache, setCache } from '../services/r2Cache';

const detailpageController = async (c: Context): Promise<DetailAnime> => {
  const id = c.req.param('id');
  const cacheKey = `anime/${id}`;

  // 1. Check R2 cache first
  const cached = await getCache<DetailAnime>(cacheKey);
  if (cached) {
    console.log(`[R2 Cache] HIT: ${cacheKey}`);
    return cached;
  }

  // 2. Cache miss — scrape from source
  const result = await axiosInstance(`/anime/${id}`);
  if (!result.success || !result.data) {
    throw new validationError(
      result.message || 'Failed to fetch detail page',
      'maybe id is incorrect : ' + id
    );
  }
  const data = extractDetailpage(result.data);

  // 3. Save to R2 in background (non-blocking)
  setCache(cacheKey, data);

  return data;
};

export default detailpageController;
