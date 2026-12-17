import { Context } from 'hono';
import { axiosInstance } from '../services/axiosInstance';
import fs from 'fs';
import path from 'path';
import config from '../config/config';

export const sitemapController = async (c: Context) => {
  const file = c.req.query('file');
  const domain = c.req.query('domain');

  if (!file || !file.endsWith('.xml')) {
    return c.text('Invalid sitemap file', 400);
  }

  if (!domain) {
    return c.text('Domain parameter is required', 400);
  }

  // Create a cache directory if it doesn't exist
  const cacheDir = path.join(process.cwd(), 'cache', 'sitemaps');
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  const cacheFilePath = path.join(cacheDir, file);

  try {
    let rawXmlText = '';

    // 1. Try to fetch the fresh sitemap from aniwatch.co.at
    try {
      const response = await axiosInstance(`/${file}`, { retries: 2 });
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch sitemap data');
      }
      rawXmlText = response.data;
      
      // Save RAW XML to local cache
      fs.writeFileSync(cacheFilePath, rawXmlText, 'utf8');
    } catch (fetchError: any) {
      console.error(`Failed to fetch fresh sitemap ${file}:`, fetchError.message);
      
      // Fallback to cache if fresh fetch fails
      if (fs.existsSync(cacheFilePath)) {
        console.log(`Serving cached version of ${file} from fallback cache.`);
        rawXmlText = fs.readFileSync(cacheFilePath, 'utf8');
      } else {
        return c.text('Sitemap not found or unreachable', 404);
      }
    }

    // 2. Rewrite the XML domains and XSL before returning
    let rewrittenXml = rawXmlText;
    
    const originalDomain = config.baseurl || 'https://aniwatch.co.at';
    const domainRegex = new RegExp(originalDomain.replace(/^https?:\/\//, '').replace(/\//g, '\\/'), 'g');
    
    rewrittenXml = rewrittenXml.replace(domainRegex, domain);
    rewrittenXml = rewrittenXml.replace(/https:\/\/aniwatch\.co\.at/g, `https://${domain}`);
    rewrittenXml = rewrittenXml.replace(/http:\/\/aniwatch\.co\.at/g, `https://${domain}`);
    
    // Strip XSL stylesheet reference
    rewrittenXml = rewrittenXml.replace(/<\?xml-stylesheet[^?]*\?>/g, '');

    // Return the dynamic rewritten XML
    return c.text(rewrittenXml, 200, { 'Content-Type': 'text/xml' });

  } catch (error: any) {
    console.error(`Critical error in sitemap controller:`, error);
    return c.text('Error processing sitemap', 500);
  }
};
