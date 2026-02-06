import { XMLParser } from "fast-xml-parser";
import type { Paper } from "./types";

const ARXIV_API_BASE = "http://export.arxiv.org/api/query";

interface ArXivEntry {
  id: string;
  title: string;
  summary: string;
  published: string;
  updated: string;
  author: { name: string } | { name: string }[];
  category: { "@_term": string } | { "@_term": string }[];
  link: { "@_href": string; "@_type"?: string }[];
}

function normalizeArray<T>(val: T | T[]): T[] {
  return Array.isArray(val) ? val : [val];
}

function parseEntry(entry: ArXivEntry): Paper {
  const authors = normalizeArray(entry.author).map((a) => a.name);
  const categories = normalizeArray(entry.category).map((c) => c["@_term"]);
  const idUrl = typeof entry.id === "string" ? entry.id : String(entry.id);
  const arxivId = idUrl.replace("http://arxiv.org/abs/", "").replace(/v\d+$/, "");

  return {
    id: arxivId,
    title: String(entry.title).replace(/\s+/g, " ").trim(),
    authors,
    abstract: String(entry.summary).replace(/\s+/g, " ").trim(),
    categories,
    published: entry.published,
    updated: entry.updated,
    url: `https://arxiv.org/abs/${arxivId}`,
  };
}

export async function fetchArxivPapers(params: {
  categories?: string[];
  query?: string;
  maxResults?: number;
  start?: number;
}): Promise<Paper[]> {
  const {
    categories = ["hep-th", "gr-qc", "quant-ph"],
    query,
    maxResults = 50,
    start = 0,
  } = params;

  let searchQuery: string;
  if (query) {
    searchQuery = query;
  } else {
    searchQuery = categories.map((c) => `cat:${c}`).join("+OR+");
  }

  const url = `${ARXIV_API_BASE}?search_query=${searchQuery}&start=${start}&max_results=${maxResults}&sortBy=submittedDate&sortOrder=descending`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`ArXiv API error: ${response.status} ${response.statusText}`);
  }

  const xml = await response.text();
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
  });
  const parsed = parser.parse(xml);

  const feed = parsed.feed;
  if (!feed || !feed.entry) {
    return [];
  }

  const entries: ArXivEntry[] = normalizeArray(feed.entry);
  return entries.map(parseEntry);
}
