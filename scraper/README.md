# EroHypno Archive Scraper

This Node.js scraper uses `axios`, `cheerio` and `music-metadata` to scrape profile links, titles, descriptions (for tags) and exact audio lengths from Soundgasm without downloading the whole audio files.

## Usage
Add your desired creators in the `creators` array in `index.js`.
```bash
npm install
node index.js
```
The data is appended to `../frontend/public/data.json` so the frontend can read it without needing a database.
