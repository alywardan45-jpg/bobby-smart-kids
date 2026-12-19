import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function precacheAllAssetsPlugin(): Plugin {
  return {
    name: 'precache-all-assets',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const urls: string[] = ['./'];
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) walk(full);
          else if (entry.name !== 'sw.js') {
            const rel = './' + path.relative(distDir, full).replace(/\\/g, '/');
            urls.push(rel);
          }
        }
      };
      walk(distDir);

      let swContent = fs.readFileSync(swPath, 'utf8');
      swContent = swContent.replace(
        /const PRECACHE_URLS = \[[\s\S]*?\];/,
        `const PRECACHE_URLS = ${JSON.stringify(urls, null, 2)};`,
      );
      fs.writeFileSync(swPath, swContent, 'utf8');
    },
  };
}

/**
 * Preload the 700-weight Cairo subsets used above the fold. Vite fingerprints
 * the font files, so the hrefs can only be resolved after the bundle exists.
 */
function fontPreloadPlugin(): Plugin {
  return {
    name: 'font-preload',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const hrefs = Object.values(ctx.bundle)
          .filter(
            (item) =>
              item.type === 'asset' &&
              /assets\/cairo-(arabic|latin)-700-[^/]+\.woff2$/.test(item.fileName),
          )
          .map((item) => `./${item.fileName}`);
        return {
          html,
          tags: hrefs.map((href) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href,
              crossorigin: 'anonymous',
            },
            injectTo: 'head-prepend' as const,
          })),
        };
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), fontPreloadPlugin(), precacheAllAssetsPlugin()],
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        // Keep React itself in a stable vendor chunk for caching. Everything
        // else (dexie, zod, jszip) follows its importer so lazy routes really
        // stay out of the initial bundle.
        manualChunks(id: string) {
          if (/node_modules[\\/](react|react-dom|scheduler|zustand)[\\/]/.test(id)) {
            return 'vendor';
          }
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    exclude: ['node_modules/**', 'dist/**', '.agents/**'],
  },
});
