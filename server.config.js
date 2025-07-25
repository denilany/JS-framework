// Development server configuration
const config = {
  port: 3000,
  host: 'localhost',
  root: '.',
  cors: true,
  cache: -1, // Disable caching for development
  openBrowser: true,
  fallback: '/example/index.html' // SPA fallback
};

module.exports = config;