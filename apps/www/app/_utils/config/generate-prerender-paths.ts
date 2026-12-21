import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { cwd } from 'node:process';
import {
  getSitePagePaths,
  SHARED_CONTENT_DIR,
  SITE_CONTENT_DIR,
} from '../files.server';

const APP_ROOT = cwd();
const CONTENT_BASE_PATH = join(APP_ROOT, './app/content');

/** Checks if a path exists and is a directory */
function isDirectory(path: string): boolean {
  return existsSync(path) && statSync(path).isDirectory();
}

/** Gets all directory names in a given path */
function getDirectories(path: string): string[] {
  if (!isDirectory(path)) return [];
  return readdirSync(path).filter((entry) => isDirectory(join(path, entry)));
}

/** Normalizes a route path to use forward slashes */
function normalizeRoutePath(path: string): string {
  return path.replace(/\\/g, '/');
}

/**
 * Recursively walks a profile's content folder and turns every `.mdx` file
 * into a `/<profile>/<...path>` route.
 */
function processMdxFiles(
  folderPath: string,
  profile: string,
  relativePath = '',
): string[] {
  const routes: string[] = [];

  try {
    const entries = readdirSync(folderPath);

    for (const entry of entries) {
      const entryPath = join(folderPath, entry);
      const entryRelativePath = relativePath
        ? join(relativePath, entry)
        : entry;

      if (statSync(entryPath).isDirectory()) {
        routes.push(...processMdxFiles(entryPath, profile, entryRelativePath));
      } else if (entry.endsWith('.mdx')) {
        const routeWithoutExtension = entryRelativePath.replace(/\.mdx$/, '');
        routes.push(normalizeRoutePath(`/${profile}/${routeWithoutExtension}`));
      }
    }
  } catch (error) {
    console.warn(`Error processing folder: ${folderPath}`, error);
  }

  return routes;
}

/**
 * Generates every static path for the app:
 *   `/`                          – the profile chooser
 *   `/<...path>`                 – each of the site's own MDX pages
 *   `/<profile>`                 – each profile's docs index
 *   `/<profile>/<...path>`       – each MDX page, plus every shared page
 *   `/llms.txt`                  – the list of pages for language models
 */
export function generatePrerenderPaths(): string[] {
  try {
    const profiles = getDirectories(CONTENT_BASE_PATH).filter(
      (dir) => dir !== SHARED_CONTENT_DIR && dir !== SITE_CONTENT_DIR,
    );
    const profileIndexRoutes = profiles.map((profile) => `/${profile}`);
    const fileRoutes = profiles.flatMap((profile) => [
      ...processMdxFiles(join(CONTENT_BASE_PATH, profile), profile),
      // Shared pages are served under every profile.
      ...processMdxFiles(join(CONTENT_BASE_PATH, SHARED_CONTENT_DIR), profile),
    ]);

    return [
      '/',
      ...getSitePagePaths(),
      ...profileIndexRoutes,
      ...new Set(fileRoutes),
      '/llms.txt',
    ];
  } catch (error) {
    console.warn(`Error determining prerender paths: ${error}`);
    return ['/'];
  }
}
