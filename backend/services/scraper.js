const axios = require('axios');
const cheerio = require('cheerio');
const botConfig = require('../config/bot_prompts');
const fs = require('fs');
const path = require('path');

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

class ScraperService {
    constructor() {
        this.cacheFile = path.join(__dirname, '../memory/scraped_data.json');
        this.cache = this.loadCache();
        this.queue = [];
        this.processing = false;
        this.maxConcurrent = 3;
        this.retryLimit = 2;
        this.axiosConfig = {
            headers: { 'User-Agent': USER_AGENT },
            timeout: 10000,
            proxy: false
        };
    }

    loadCache() {
        try {
            if (fs.existsSync(this.cacheFile)) {
                return JSON.parse(fs.readFileSync(this.cacheFile, 'utf8'));
            }
        } catch (e) {
            console.error('[Scraper] Failed to load cache:', e.message);
        }
        return { products: {}, knowledge: {} };
    }

    saveCache() {
        try {
            const dir = path.dirname(this.cacheFile);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(this.cacheFile, JSON.stringify(this.cache, null, 2));
        } catch (e) {
            console.error('[Scraper] Failed to save cache:', e.message);
        }
    }

    async scrapeAll() {
        console.log('[Scraper] Starting full scrape...');
        
        const productUrls = botConfig.product_urls || [];
        const knowledgeUrls = botConfig.knowledge_urls || [];

        const productTasks = productUrls.map(url => ({ url, type: 'product' }));
        const knowledgeTasks = knowledgeUrls.map(url => ({ url, type: 'knowledge' }));

        this.queue.push(...productTasks, ...knowledgeTasks);
        await this.processQueue();
        
        this.saveCache();
        console.log('[Scraper] Full scrape complete.');
    }

    async processQueue() {
        if (this.processing) return;
        this.processing = true;

        const workers = [];
        for (let i = 0; i < this.maxConcurrent; i++) {
            workers.push(this.worker());
        }

        await Promise.all(workers);
        this.processing = false;
    }

    async worker() {
        while (this.queue.length > 0) {
            const task = this.queue.shift();
            if (!task) continue;

            let attempts = 0;
            let success = false;

            while (attempts <= this.retryLimit && !success) {
                try {
                    console.log(`[Scraper] Processing (${task.type}): ${task.url} (Attempt ${attempts + 1})`);
                    
                    if (task.type === 'product') {
                        await this.scrapeProduct(task.url);
                    } else {
                        await this.scrapeKnowledge(task.url);
                    }
                    
                    success = true;
                } catch (e) {
                    attempts++;
                    console.error(`[Scraper] Failed to scrape ${task.url}:`, e.message);
                    if (attempts <= this.retryLimit) {
                        await new Promise(resolve => setTimeout(resolve, 1000 * attempts));
                    }
                }
            }
        }
    }

    async scrapeProduct(url) {
        // If it's a JSON endpoint (Shopify)
        if (url.endsWith('.json')) {
            const { data } = await axios.get(url, this.axiosConfig);
            if (data && data.products) {
                data.products.forEach(p => {
                    const price = p.variants?.[0]?.price;
                    const compareAtPrice = p.variants?.[0]?.compare_at_price;
                    const onSale = compareAtPrice && parseFloat(compareAtPrice) > parseFloat(price);
                    
                    console.log(`[Scraper] Found product: ${p.title}`);
                    this.cache.products[p.id] = {
                        id: p.id,
                        title: p.title,
                        price: price,
                        compareAtPrice: compareAtPrice,
                        onSale: !!onSale,
                        description: p.body_html?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
                        features: typeof p.tags === 'string' ? p.tags.split(',').map(t => t.trim()) : (Array.isArray(p.tags) ? p.tags : []),
                        link: `${new URL(url).origin}/products/${p.handle}`,
                        image: p.images?.[0]?.src,
                        vendor: p.vendor,
                        productType: p.product_type,
                        lastScraped: Date.now()
                    };
                });
            }
            return;
        }

        // Regular product page
        const { data: html } = await axios.get(url, this.axiosConfig);
        const $ = cheerio.load(html);

        // Simple extraction logic - can be improved per site
        const title = $('h1').first().text().trim() || $('title').text().trim();
        
        // Filter out non-product titles like "Filter", "Sort by", "Cart"
        const noiseKeywords = ['filter', 'sort by', 'cart', 'navigation', 'menu', 'checkout', 'item added to your cart', 'results', 'products'];
        if (!title || noiseKeywords.some(k => title.toLowerCase().includes(k))) {
            return;
        }

        const priceRaw = $('[class*="price"], [id*="price"]').first().text().trim();
        // If no price is found, it's likely not a product page we want to scrape
        if (!priceRaw || priceRaw.length > 20) {
            return;
        }

        const description = $('[class*="description"], [id*="description"]').first().text().trim() || $('meta[name="description"]').attr('content');
        
        const features = [];
        $('ul li').each((i, el) => {
            const text = $(el).text().trim();
            if (text.length > 10 && text.length < 200) features.push(text);
        });

        this.cache.products[url] = {
            id: url,
            title,
            price: priceRaw,
            description,
            features: features.slice(0, 10),
            link: url,
            lastScraped: Date.now()
        };
    }

    async scrapeKnowledge(url) {
        const { data: html } = await axios.get(url, this.axiosConfig);
        const $ = cheerio.load(html);

        // Remove noise
        $('script, style, nav, footer, header, svg, img, noscript').remove();
        
        const content = $('body').text()
            .replace(/\s+/g, ' ')
            .trim();

        this.cache.knowledge[url] = {
            url,
            content,
            lastScraped: Date.now()
        };
    }

    getProducts() {
        return Object.values(this.cache.products);
    }

    getKnowledge() {
        return Object.values(this.cache.knowledge);
    }
}

module.exports = new ScraperService();
