import { load } from 'cheerio';
import { Element } from 'domhandler';
import { AnimeFeatured, TrendingAnime } from '../types/anime';

export interface ListPageResponse {
  pageInfo: {
    currentPage: number;
    hasNextPage: boolean;
    totalPages: number;
  };
  response: ListPageAnime[];
  top10: {
    today: TrendingAnime[] | null;
    week: TrendingAnime[] | null;
    month: TrendingAnime[] | null;
  };
  genres: string[];
}

export interface ListPageAnime extends AnimeFeatured {
  episodeId: string | null;
  duration: string | null;
  description: string | null;
  isBig: boolean;
}

export const extractListPage = (html: string): ListPageResponse => {
  const $ = load(html);

  const response: ListPageAnime[] = [];
  // Always extract sidebar (top10, genres) — even when anime list is empty (e.g. dubbed-anime)
  $('.block_area-content.block_area-list.film_list .film_list-wrap .flw-item').each(
    (i: number, el: Element) => {
      const obj: ListPageAnime = {
        title: null,
        alternativeTitle: null,
        id: null,
        episodeId: null,
        poster: null,
        episodes: {
          sub: null,
          dub: null,
          eps: null,
        },
        type: null,
        duration: null,
        description: null,
        isBig: false,
      };

      obj.poster = $(el).find('.film-poster .film-poster-img').attr('data-src') || null;
      obj.episodes.sub = Number($(el).find('.film-poster .tick .tick-sub').text()) || null;
      obj.episodes.dub = Number($(el).find('.film-poster .tick .tick-dub').text()) || null;

      const epsText = $(el).find('.film-poster .tick .tick-eps').length
        ? $(el).find('.film-poster .tick .tick-eps').text()
        : $(el).find('.film-poster .tick .tick-sub').text();
      obj.episodes.eps = Number(epsText) || null;

      const titleEl = $(el).find('.film-detail .film-name .dynamic-name');

      obj.title = titleEl.text().trim();
      obj.alternativeTitle = titleEl.attr('data-jname') || null;

      // Anime ID from title link (keep exact path, e.g. "anime/slug" or "slug-episode-1")
      let titleHref = titleEl.attr('href') || '';
      if (titleHref.startsWith('https://aniwatch.co.at/')) {
        titleHref = titleHref.replace('https://aniwatch.co.at/', '');
      } else if (titleHref.startsWith('/')) {
        titleHref = titleHref.substring(1);
      }
      if (titleHref.endsWith('/')) titleHref = titleHref.slice(0, -1);

      let rawId = titleHref;
      if (rawId.includes('?')) rawId = rawId.split('?')[0];
      obj.id = rawId || null;

      // Episode ID from play button href (we can just use the same as id if they match, which they usually do)
      let playHref = $(el).find('.film-poster .film-poster-ahref').attr('href') || '';
      if (playHref.startsWith('https://aniwatch.co.at/')) {
        playHref = playHref.replace('https://aniwatch.co.at/', '');
      } else if (playHref.startsWith('/')) {
        playHref = playHref.substring(1);
      }
      if (playHref.endsWith('/')) playHref = playHref.slice(0, -1);

      let rawEpId = playHref;
      if (rawEpId.includes('?')) rawEpId = rawEpId.split('?')[0];
      obj.episodeId = rawEpId || rawId || null;

      obj.type = $(el).find('.fd-infor .fdi-item').first().text();
      obj.duration = $(el).find('.fd-infor .fdi-duration').text();
      obj.description = $(el).find('.film-detail .description').text().trim() || null;
      obj.isBig = $(el).hasClass('flw-item-big');

      response.push(obj);
    }
  );

  const paginationEl = $('.pre-pagination .pagination .page-item');

  let currentPage: number, hasNextPage: boolean, totalPages: number;
  if (!paginationEl.length) {
    currentPage = 1;
    hasNextPage = false;
    totalPages = 1;
  } else {
    currentPage = Number(paginationEl.find('.active .page-link').text());
    hasNextPage = !paginationEl.last().hasClass('active');
    totalPages = hasNextPage
      ? Number(paginationEl.last().find('.page-link').attr('href')?.split('page=').at(-1)) || 1
      : Number(paginationEl.last().find('.page-link').text()) || 1;
  }

  const pageInfo = {
    totalPages,
    currentPage,
    hasNextPage,
  };

  const $top10 = $('.block_area .cbox');
  const $genres = $('.sb-genre-list');

  const extractTopTen = (id: string): TrendingAnime[] => {
    const res = $top10
      .find(`${id} ul li`)
      .map((i: number, el: Element) => {
        const obj: TrendingAnime = {
          title: $(el).find('.film-name a').text() || null,
          rank: i + 1,
          alternativeTitle: $(el).find('.film-name a').attr('data-jname') || null,
          id: $(el).find('.film-name a').attr('href')?.split('/').filter(Boolean).pop() || null,
          poster: $(el).find('.film-poster img').attr('data-src') || null,
        };
        return obj;
      })
      .get();
    return res;
  };

  const top10 = {
    today: extractTopTen('#top-viewed-day'),
    week: extractTopTen('#top-viewed-week'),
    month: extractTopTen('#top-viewed-month'),
  };

  const genres: string[] = [];
  $($genres)
    .find('li')
    .each((i: number, el: Element) => {
      const genre = $(el).find('a').attr('title')?.toLocaleLowerCase() || '';
      if (genre) genres.push(genre);
    });

  return { pageInfo, response, top10, genres };
};
