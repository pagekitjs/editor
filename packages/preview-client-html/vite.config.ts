import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig(({ mode }) => {
  const isCdnBuild = mode === 'cdn';

  return {
    plugins: [
      !isCdnBuild &&
        dts({
          processor: 'ts',
          outDirs: 'dist',
          entryRoot: 'src',
          include: ['src/**/*'],
          bundleTypes: false,
          insertTypesEntry: true,
        }),
    ].filter(Boolean),

    build: {
      lib: {
        entry: 'src/index.ts',
        name: 'HtmlPreviewClient',
        formats: [isCdnBuild ? 'iife' : 'es'],
        fileName: () => (isCdnBuild ? 'html.cdn.js' : 'index.js'),
      },
      rollupOptions: {
        external: isCdnBuild ? [] : ['@composely/preview-client', 'morphdom'],
        output: {
          inlineDynamicImports: isCdnBuild,
        },
      },

      target: 'es2020',
      minify: isCdnBuild,
      emptyOutDir: false,
    },
  };
});
