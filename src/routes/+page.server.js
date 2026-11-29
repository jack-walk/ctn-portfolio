import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import content from '$lib/data/content.yaml';
import homepageSections from '$lib/data/homepage-sections.js';

function parseCsv(csvText = '') {
  const rows = [];
  let currentRow = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentField += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      currentRow.push(currentField);
      currentField = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i += 1;
      }

      currentRow.push(currentField);
      if (currentRow.some((field) => field.trim() !== '')) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
      continue;
    }

    currentField += char;
  }

  currentRow.push(currentField);
  if (currentRow.some((field) => field.trim() !== '')) {
    rows.push(currentRow);
  }

  return rows;
}

function parseBestClips(csvText = '') {
  const rows = parseCsv(csvText);

  if (rows.length < 2) {
    return [];
  }

  const headerRowIndex = rows.findIndex(
    (row) => row[0]?.trim().toLowerCase() === 'url'
  );

  if (headerRowIndex === -1 || !rows[headerRowIndex + 1]) {
    return [];
  }

  const [urlKey, titleKey, newsroomKey, dateKey, tagsKey] = rows[
    headerRowIndex
  ].map((value) => value.trim().toLowerCase());

  return rows.slice(headerRowIndex + 1).map((row, index) => {
    const rawTags = row[4] ?? '';

    return {
      id: `best-clip-${index + 1}`,
      [urlKey || 'url']: row[0]?.trim() ?? '',
      [titleKey || 'title']: row[1]?.trim() ?? '',
      [newsroomKey || 'newsroom']: row[2]?.trim() ?? '',
      [dateKey || 'date']: row[3]?.trim() ?? '',
      [tagsKey || 'tags']: rawTags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    };
  });
}

function parseSpotlightClips(csvText = '') {
  const rows = parseCsv(csvText);

  if (rows.length < 2) {
    return [];
  }

  const headerRowIndex = rows.findIndex(
    (row) => row[0]?.trim().toLowerCase() === 'url'
  );

  if (headerRowIndex === -1 || !rows[headerRowIndex + 1]) {
    return [];
  }

  return rows.slice(headerRowIndex + 1).map((row, index) => ({
    id: `spotlight-clip-${index + 1}`,
    href: row[0]?.trim() ?? '',
    headline: row[1]?.trim() ?? '',
    outlet: row[2]?.trim() ?? '',
    date: row[3]?.trim() ?? '',
    image: row[4]?.trim() ?? '',
    imageAlt: row[5]?.trim() ?? '',
  }));
}

export const load = async () => {
  const bestClipsPath = resolve('static/data/best-clips.csv');
  const spotlightPath = resolve('static/data/spotlight-clips.csv');

  const [bestClipsCsv, spotlightCsv] = await Promise.all([
    readFile(bestClipsPath, 'utf8'),
    readFile(spotlightPath, 'utf8'),
  ]);

  const bestClips = parseBestClips(bestClipsCsv);
  const spotlightClips = parseSpotlightClips(spotlightCsv).filter(
    (clip) => clip.href && clip.headline
  );

  const spotlightUrls = new Set(
    spotlightClips.map((clip) => clip.href.trim().toLowerCase())
  );

  const filteredBestClips = bestClips.filter(
    (clip) => !spotlightUrls.has((clip.url ?? '').trim().toLowerCase())
  );

  return {
    showHeader: false,
    showFooter: false,
    content,
    homepageSections,
    bestClips: filteredBestClips,
    spotlightClips,
  };
};
