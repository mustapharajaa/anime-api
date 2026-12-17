import { load } from 'cheerio';
import { WatchAnime, Episode, Server } from '../types/anime';

export const extractWatchpage = (html: string): WatchAnime => {
  const $ = load(html);

  const obj: WatchAnime = {
    animeInfo: {
      title: null,
      alternativeTitle: null,
      id: null,
      poster: null,
      description: null,
    },
    episodes: [],
    servers: [],
  };

  const detail = $('.anis-watch-detail');
  const titleEl = detail.find('.film-name a');
  
  obj.animeInfo.title = titleEl.text().trim() || null;
  obj.animeInfo.alternativeTitle = titleEl.attr('data-jname') || null;
  obj.animeInfo.id = titleEl.attr('href')?.split('/').filter(Boolean).at(-1) || null;
  obj.animeInfo.poster = detail.find('.film-poster-img').attr('src') || null;
  obj.animeInfo.description = detail.find('.film-description .text').text().trim() || null;

  // Extract Episodes
  $('.ssl-item.ep-item').each((i, el) => {
    const epObj: Episode = {
      title: null,
      alternativeTitle: null,
      id: null,
      isFiller: false,
      episodeNumber: parseInt($(el).attr('data-number') || String(i + 1), 10),
    };
    epObj.title = $(el).attr('title') || null;
    epObj.id = $(el).attr('href')?.split('/').filter(Boolean).at(-1) || null;
    epObj.isFiller = $(el).hasClass('ssl-item-filler');
    epObj.alternativeTitle = $(el).find('.ep-name.e-dynamic-name').attr('data-jname') || null;

    obj.episodes.push(epObj);
  });

  // Extract Servers
  $('.server-item').each((i, el) => {
    const serverObj: Server = {
      serverName: $(el).attr('data-server-name') || $(el).text().trim(),
      type: $(el).attr('data-type') || 'sub',
      hash: $(el).attr('data-hash') || null,
    };
    obj.servers.push(serverObj);
  });

  return obj;
};
