/**
 * Markdown versions of the pages, made from their HTML.
 * Based on the same file in designsystemet.no:
 * https://github.com/digdir/designsystemet/blob/main/apps/www/server/markdown-negotiation.js
 */
import { NodeHtmlMarkdown } from 'node-html-markdown';
import { parse } from 'node-html-parser';

const SITE_NAME = 'design.digdir.no';

const nhm = new NodeHtmlMarkdown();

function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}

/** The page title, without the site name at the end. */
function extractTitle(root) {
  const title = root.querySelector('title')?.textContent.trim() || '';
  return title.endsWith(SITE_NAME)
    ? title.slice(0, -SITE_NAME.length).replace(/[\s-]+$/, '')
    : title;
}

function extractDescription(root) {
  const el =
    root.querySelector('meta[property="og:description"]') ||
    root.querySelector('meta[name="description"]');
  return el?.getAttribute('content')?.trim() || '';
}

/** What is left out of the Markdown: navigation, controls and things that are only visual. */
const REMOVE_SELECTORS = [
  'nav',
  'aside', // the sidebar and the table of contents
  'button',
  'dialog',
  '[popover]',
  'script',
  'style',
  'svg',
  'template', // React streaming templates
  'input',
  'select',
  'textarea',
  'label',
  'canvas',
  '[role="tablist"]',
  'ds-tablist',
  '[aria-hidden="true"]',
  'img[alt=""]', // decorative images
  'a.ds-button',
];

/**
 * Parse the HTML of a page and return only its content, with links to other
 * pages pointing to their Markdown version.
 */
function extractMainContent(html, pageUrl) {
  const root = parse(html);

  const title = extractTitle(root);
  const description = extractDescription(root);
  const lang = root.querySelector('html')?.getAttribute('lang') || '';

  // On a profile's pages, #content is the page without the sidebar.
  const content = root.querySelector('#content') || root.querySelector('#main');
  if (!content) {
    return { cleanedHtml: html, title, description, lang };
  }

  for (const selector of REMOVE_SELECTORS) {
    for (const el of content.querySelectorAll(selector)) {
      el.remove();
    }
  }

  // A download link has its label, title and file size in elements of their own.
  for (const link of content.querySelectorAll('a[download]')) {
    link.textContent = link
      .querySelectorAll('*')
      .flatMap((el) => el.childNodes)
      .filter((node) => node.nodeType === 3 && node.text.trim())
      .map((node) => node.text.trim())
      .join(' ');
  }

  for (const link of content.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    if (
      !href ||
      /^[#?]/.test(href) ||
      link.hasAttribute('download') ||
      !URL.canParse(href, pageUrl)
    ) {
      continue;
    }

    const target = new URL(href, pageUrl);
    if (
      ![pageUrl.origin, `https://${SITE_NAME}`].includes(target.origin) ||
      !isPage(target.pathname)
    ) {
      continue;
    }

    target.pathname = markdownPath(target.pathname);
    link.setAttribute(
      'href',
      /^[a-z][a-z\d+.-]*:|^\/\//i.test(href)
        ? target.href
        : `${target.pathname}${target.search}${target.hash}`,
    );
  }

  return { cleanedHtml: content.innerHTML, title, description, lang };
}

/** Pages have a Markdown version. Files, the API and redirects do not. */
function isPage(pathname) {
  return (
    !pathname.split('/').pop()?.includes('.') &&
    !/^\/(?:api|assets|kontakt)(?:\/|$)/.test(pathname)
  );
}

function markdownPath(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  return isPage(path) ? `${path}.md` : pathname;
}

function markdownLocation(location, origin) {
  // A Location that is not a URL is passed on as it is
  if (!URL.canParse(location, origin)) return location;
  const target = new URL(location, origin);
  if (target.origin !== origin || !isPage(target.pathname)) {
    return location;
  }

  target.pathname = markdownPath(target.pathname);
  return location.startsWith('/')
    ? `${target.pathname}${target.search}${target.hash}`
    : target.href;
}

/** The Markdown version of a page, with its metadata as YAML front matter. */
export function htmlToMarkdown(html, pageUrl) {
  const { cleanedHtml, title, description, lang } = extractMainContent(
    html,
    pageUrl,
  );

  const frontmatter = [
    '---',
    `title: ${JSON.stringify(title)}`,
    description ? `description: ${JSON.stringify(description)}` : null,
    `url: ${JSON.stringify(`${pageUrl.pathname}${pageUrl.search}`)}`,
    lang ? `language: ${JSON.stringify(lang)}` : null,
    '---',
  ]
    .filter(Boolean)
    .join('\n');

  return `${frontmatter}\n\n${nhm.translate(cleanedHtml).trim()}`;
}

/** The headers of a Markdown response, in place of the ones of the HTML it was made from */
function setMarkdownHeaders(req, res, markdown) {
  res.removeHeader('content-length');
  res.removeHeader('etag');
  res.removeHeader('last-modified');
  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  if (req.method !== 'HEAD') {
    res.setHeader('x-markdown-tokens', String(estimateTokens(markdown)));
  }
  res.setHeader(
    'Content-Signal',
    `ai-train=${process.env.APP_ENV === 'production' ? 'yes' : 'no'}, search=yes, ai-input=yes`,
  );
  // Set by markdownNegotiation before this, but the response can have replaced it
  res.vary('Accept');
}

/**
 * Express middleware that converts HTML responses to Markdown
 * when requested through a .md URL or Accept: text/markdown.
 *
 * The output leaves out the header, footer, navigation and interactive
 * controls, keeping only the content of the page.
 */
export function markdownNegotiation(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }

  // A request target or Host header that is not a URL (`//[`, `host:99999`) is a malformed request
  if (!URL.canParse(req.url, 'http://localhost')) {
    return res.status(400).end();
  }
  const url = new URL(req.url, 'http://localhost');
  // Skills for AI assistants are Markdown files already (`/skills/<name>/SKILL.md`): serve them as they are.
  if (url.pathname.startsWith('/skills/')) {
    return next();
  }
  const markdownUrl = /\.md\/?$/.test(url.pathname);
  if (markdownUrl) {
    url.pathname = url.pathname.replace(/\.md\/?$/, '') || '/';
    req.url = `${url.pathname}${url.search}`;
    // React Router's Express adapter builds its request from originalUrl.
    req.originalUrl = req.url;
  }
  const canonicalUrl = req.url;

  // HTML responses must vary too, otherwise caches can mix the representations.
  res.vary('Accept');
  if (
    !markdownUrl &&
    req.accepts(['html', 'text/markdown']) !== 'text/markdown'
  ) {
    return next();
  }

  /* Parsed here, and not in res.end below: res.end is called from stream and file callbacks, where
   * nothing catches an error, so a URL that does not parse there would stop the server. */
  const origin = `${req.protocol}://${req.get('host')}`;
  if (!URL.canParse(origin) || !URL.canParse(canonicalUrl, origin)) {
    return res.status(400).end();
  }
  const pageUrl = new URL(canonicalUrl, origin);

  req.headers.accept = 'text/markdown';
  // Static-file validators describe HTML bytes, not the Markdown representation.
  delete req.headers['if-none-match'];
  delete req.headers['if-modified-since'];
  delete req.headers.range;
  delete req.headers['if-range'];

  const chunks = [];
  const originalWrite = res.write;
  const originalEnd = res.end;

  res.write = (chunk, ...args) => {
    if (!res.getHeader('content-type')?.toString().includes('text/html')) {
      return originalWrite.call(res, chunk, ...args);
    }
    const encoding = args.find((a) => typeof a === 'string') || 'utf-8';
    const callback = args.find((a) => typeof a === 'function');

    if (chunk != null) {
      chunks.push(
        typeof chunk === 'string'
          ? Buffer.from(chunk, encoding)
          : Buffer.from(chunk),
      );
    }

    if (callback) process.nextTick(callback);
    return true;
  };

  const endAsMarkdown = (chunk, ...args) => {
    const location = res.getHeader('location');
    if (markdownUrl && location) {
      res.setHeader(
        'Location',
        markdownLocation(location.toString(), pageUrl.origin),
      );
    }

    const contentType = (res.getHeader('content-type') || '').toString();
    if (!contentType.includes('text/html')) {
      return originalEnd.call(res, chunk, ...args);
    }

    const encoding = args.find((a) => typeof a === 'string') || 'utf-8';
    const callback = args.find((a) => typeof a === 'function');

    if (chunk != null && typeof chunk !== 'function') {
      chunks.push(
        typeof chunk === 'string'
          ? Buffer.from(chunk, encoding)
          : Buffer.from(chunk),
      );
    }

    if (chunks.length > 0 || req.method === 'HEAD') {
      const html = Buffer.concat(chunks).toString('utf-8');
      const markdown = htmlToMarkdown(html, pageUrl);

      setMarkdownHeaders(req, res, markdown);
      return originalEnd.call(
        res,
        req.method === 'HEAD' ? undefined : markdown,
        'utf-8',
        callback,
      );
    }

    return originalEnd.call(res, callback);
  };

  res.end = (chunk, ...args) => {
    try {
      return endAsMarkdown(chunk, ...args);
    } catch (error) {
      /* An error here is outside Express' error handling and would stop the server, so the response
       * is ended without a body instead. res.end is put back first: Express' own error response
       * must not come through the conversion again. */
      console.error('Error converting response to Markdown:', error);
      res.end = originalEnd;
      res.write = originalWrite;
      if (!res.headersSent) {
        res.statusCode = 500;
        res.removeHeader('content-length');
      }
      return originalEnd.call(res);
    }
  };

  next();
}
