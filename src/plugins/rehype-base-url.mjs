import {visit} from 'unist-util-visit';

/**
 * Rehype plugin to prepend the base URL to image sources in markdown content
 * This ensures images work correctly when deployed to GitHub Pages with a base path
 */
export function rehypeBaseUrl(config) {
  return (tree) => {
    // Get base URL from config, default to empty string
    const base = config?.base?.replace(/\/$/, '') || '';
    
    // Only process if we have a base URL (not empty or just '/')
    if (!base || base === '') {
      return;
    }

    const prependBase = (value) => {
      if (
        typeof value === 'string' &&
        value.startsWith('/') &&
        !value.startsWith('//') &&
        value !== base &&
        !value.startsWith(`${base}/`)
      ) {
        return `${base}${value}`;
      }
      return value;
    };

    visit(tree, 'element', (node) => {
      // Handle img tags
      if (node.tagName === 'img' && node.properties?.src) {
        node.properties.src = prependBase(node.properties.src);
      }

      // Handle video tags (for video content in markdown)
      if (node.tagName === 'video' && node.properties?.src) {
        node.properties.src = prependBase(node.properties.src);
      }

      // Handle source tags inside video/picture elements
      if (node.tagName === 'source' && node.properties?.src) {
        node.properties.src = prependBase(node.properties.src);
      }

      // Handle anchor links pointing to root-relative documents/assets/routes
      if (node.tagName === 'a' && node.properties?.href) {
        node.properties.href = prependBase(node.properties.href);
      }
    });
  };
}
