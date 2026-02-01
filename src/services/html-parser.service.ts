import * as cheerio from 'cheerio';
import type { ParseResult, PageMetadata } from '../types';

const extractMetadata = ($: cheerio.CheerioAPI): PageMetadata =>
  Object.freeze({
    title: $('title').first().text().trim(),
    description: $('meta[name="description"]').attr('content')?.trim() ?? '',
    keywords: $('meta[name="keywords"]').attr('content')?.trim() ?? '',
  });

const extractLinks = ($: cheerio.CheerioAPI): readonly string[] => {
  const links: string[] = [];
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    if (href) {
      links.push(href);
    }
  });
  return Object.freeze(links);
};

export const parseHtml = (html: string, baseUrl: string): ParseResult => {
  const $ = cheerio.load(html, { baseURI: baseUrl });
  return Object.freeze({
    metadata: extractMetadata($),
    links: extractLinks($),
  });
};
