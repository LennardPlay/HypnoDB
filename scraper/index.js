import axios from 'axios';
import * as cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseStream } from 'music-metadata';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, '../frontend/public/data.json');

const creators = [
    'ChaosDoll',
    'ScarletVelira',
    'kinky_-cleo',
    'MommySammys'
    // Add more here later
];

async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function scrapeProfile(creator) {
    const profileUrl = `https://soundgasm.net/u/${creator}`;
    console.log(`Scraping profile: ${profileUrl}`);
    try {
        const response = await axios.get(profileUrl);
        const $ = cheerio.load(response.data);
        const links = [];

        $('.sound-details a').each((i, el) => {
            const href = $(el).attr('href');
            if (href) {
                links.push(href);
            }
        });

        return links;
    } catch (error) {
        console.error(`Error scraping profile ${creator}:`, error.message);
        return [];
    }
}

async function getAudioLength(audioUrl) {
    try {
        const response = await axios({
            method: 'get',
            url: audioUrl,
            responseType: 'stream'
        });

        let durationStr = "00:00";
        try {
            const metadata = await parseStream(response.data);
            if (metadata.format.duration) {
                const seconds = Math.floor(metadata.format.duration);
                const mins = Math.floor(seconds / 60);
                const secs = seconds % 60;
                durationStr = `${mins}:${secs.toString().padStart(2, '0')}`;
            }
        } catch (err) {
            console.error("Metadata parse error:", err.message);
        } finally {
            response.data.destroy(); // Close stream to save bandwidth
        }
        return durationStr;
    } catch (err) {
        console.error("Error fetching audio length:", err.message);
        return "00:00";
    }
}

async function scrapeAudioPage(url, creator) {
    console.log(`Scraping audio: ${url}`);
    try {
        const response = await axios.get(url);
        const $ = cheerio.load(response.data);

        const title = $('.jp-title').text().trim();
        const description = $('.jp-description').text() || '';

        const tags = [];
        const tagRegex = /#([\w-]+)/g;
        let match;
        while ((match = tagRegex.exec(description)) !== null) {
            tags.push(match[1].toLowerCase());
        }

        // Find audio source URL
        let audioUrl = null;
        const html = response.data;
        const m4aMatch = html.match(/m4a:\s*"([^"]+)"/);
        if (m4aMatch) {
            audioUrl = m4aMatch[1];
        } else {
             const mp3Match = html.match(/mp3:\s*"([^"]+)"/);
             if (mp3Match) audioUrl = mp3Match[1];
        }

        let lengthStr = "00:00";
        if (audioUrl) {
            lengthStr = await getAudioLength(audioUrl);
        }

        const parts = url.split('/');
        const id = parts[parts.length - 1];

        return {
            id: `${creator}-${id}`,
            url,
            title,
            creator,
            tags: [...new Set(tags)],
            length: lengthStr
        };

    } catch (error) {
        console.error(`Error scraping audio ${url}:`, error.message);
        return null;
    }
}

async function main() {
    let existingData = [];
    if (fs.existsSync(DATA_FILE)) {
        try {
            const content = fs.readFileSync(DATA_FILE, 'utf-8');
            existingData = JSON.parse(content);
        } catch (e) {
            console.error("Error reading existing data:", e);
        }
    }

    const existingIds = new Set(existingData.map(item => item.id));
    let newData = [];

    for (const creator of creators) {
        const links = await scrapeProfile(creator);
        console.log(`Found ${links.length} links for ${creator}`);

        // To build the PoC, we will scrape maximum 15 links per run
        // to not take too much time in testing. In real prod we do all.
        const linksToScrape = links.slice(0, 50);

        for (const link of linksToScrape) {
            const parts = link.split('/');
            const id = `${creator}-${parts[parts.length - 1]}`;

            if (existingIds.has(id)) {
                console.log(`Skipping already scraped audio: ${id}`);
                continue;
            }

            const audioData = await scrapeAudioPage(link, creator);
            if (audioData) {
                newData.push(audioData);
            }

            await delay(1000);
        }
    }

    if (newData.length > 0) {
        const allData = [...newData, ...existingData];
        const dir = path.dirname(DATA_FILE);
        if (!fs.existsSync(dir)){
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(DATA_FILE, JSON.stringify(allData, null, 2));
        console.log(`Saved ${newData.length} new audios. Total: ${allData.length}`);
    } else {
        console.log("No new audios found.");
    }
}

main();
