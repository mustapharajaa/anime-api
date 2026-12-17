const config = {
  baseurl: 'https://aniwatch.co.at',
  baseurl2: 'https://aniwatch.co.at',
  origin: '*',
  port: process.env.PORT ? parseInt(process.env.PORT, 10) : 5000,

  headers: {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64; rv:122.0) Gecko/20100101 Firefox/122.0',
  },

  logLevel: 'INFO',
  enableLogging: false,
  isProduction: true,
  isDevelopment: false,
};

export default config;
