const axios = require("axios");
const cheerio = require("cheerio");
const dayjs = require("dayjs");

const DEFAULT_TIMEOUT = 15000;

function normaliseText(value = "") {
  return value.replace(/\s+/g, " ").trim();
}

function parseDate(value) {
  if (!value) return null;
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.toISOString() : null;
}

async function request(url, options = {}) {
  const response = await axios.get(url, {
    timeout: DEFAULT_TIMEOUT,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
    },
    ...options
  });
  return response.data;
}

async function parseRssFeed(url) {
  const xml = await request(url);
  const $ = cheerio.load(xml, { xmlMode: true });
  const items = [];

  $("item").each((_, element) => {
    const node = $(element);
    const title = normaliseText(node.find("title").first().text());
    const link = normaliseText(node.find("link").first().text());

    if (!title || !link) return;

    const description = normaliseText(node.find("description").first().text());
    const pubDate = parseDate(node.find("pubDate").first().text());

    items.push({
      title,
      summary: description || null,
      url: link,
      published_at: pubDate
    });
  });

  return items;
}

async function parseGoogleNews(keyword) {
  const url = new URL("https://news.google.com/rss/search");
  url.searchParams.set("q", keyword);
  url.searchParams.set("hl", "zh-CN");
  url.searchParams.set("gl", "CN");
  url.searchParams.set("ceid", "CN:zh-Hans");
  return parseRssFeed(url.toString());
}

async function parseHtmlFeed(url, config = {}) {
  const html = await request(url);
  const $ = cheerio.load(html);
  const {
    itemSelector = "article",
    titleSelector = "h3, h2, h1",
    linkSelector,
    summarySelector,
    dateSelector,
    dateAttr,
    baseUrl
  } = config;

  const items = [];

  $(itemSelector).each((_, element) => {
    const node = $(element);
    const titleNode = titleSelector ? node.find(titleSelector).first() : node;
    const linkNode = linkSelector ? node.find(linkSelector).first() : titleNode.closest("a");

    const title = normaliseText(titleNode.text());
    let href = linkNode?.attr("href") || "";
    if (!href && linkNode?.attr("data-href")) {
      href = linkNode.attr("data-href");
    }

    if (!title || !href) return;

    let urlCandidate = href;
    if (baseUrl && href.startsWith("/")) {
      urlCandidate = new URL(href, baseUrl).toString();
    }

    const summary = summarySelector
      ? normaliseText(node.find(summarySelector).first().text())
      : null;

    let publishedAt = null;
    if (dateSelector) {
      const dateNode = node.find(dateSelector).first();
      const raw = dateAttr ? dateNode.attr(dateAttr) : dateNode.text();
      publishedAt = parseDate(normaliseText(raw));
    }

    items.push({
      title,
      summary: summary || null,
      url: urlCandidate,
      published_at: publishedAt
    });
  });

  return items;
}

async function fetchNewsForBrand(brand) {
  const parserConfig = (() => {
    try {
      return JSON.parse(brand.parser_config || "{}");
    } catch (error) {
      return {};
    }
  })();

  switch (brand.parser) {
    case "rss":
      if (!brand.news_feed_url) {
        throw new Error(`品牌 ${brand.name} 未配置 RSS 链接`);
      }
      return parseRssFeed(brand.news_feed_url);
    case "html":
      if (!brand.news_feed_url) {
        throw new Error(`品牌 ${brand.name} 未配置 HTML 来源`);
      }
      return parseHtmlFeed(brand.news_feed_url, parserConfig);
    case "google-news":
    default: {
      const keyword = parserConfig.keyword || brand.name;
      if (!keyword) {
        throw new Error(`品牌 ${brand.name} 未提供搜索关键词`);
      }
      return parseGoogleNews(keyword);
    }
  }
}

module.exports = {
  fetchNewsForBrand
};
