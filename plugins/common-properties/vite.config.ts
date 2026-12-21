import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import dts from 'vite-plugin-dts';
import Icons from 'unplugin-icons/vite';
import Components from 'unplugin-vue-components/vite';
import IconsResolver from 'unplugin-icons/resolver';
import tailwindcss from '@tailwindcss/vite';

import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';
import PrefixWrap from 'postcss-prefixwrap';

export default defineConfig({
  plugins: [
    dts({
      processor: 'vue',
      outDirs: 'dist',
      entryRoot: 'src',
      include: ['src/**/*'],
      bundleTypes: false,
      insertTypesEntry: true,
    }),
    vue(),
    tailwindcss(),
    cssInjectedByJsPlugin({
      jsAssetsFilterFunction: function customJsAssetsfilterFunction(outputChunk) {
        return outputChunk.fileName.startsWith('index');
      },
    }),

    Icons({
      compiler: 'vue3',
      autoInstall: true,
    }),
    Components({
      dts: false,
      resolvers: [IconsResolver({ prefix: false, alias: { icon: 'heroicons' } })],
    }),
  ],

  css: {
    postcss: {
      plugins: [PrefixWrap('.__pagekit')],
    },
  },

  build: {
    lib: {
      entry: 'src/index.ts',
      name: 'CommonPropertiesPlugin',
      formats: ['es', 'umd'],
      fileName: (format) => `index.${format === 'es' ? 'js' : 'cjs'}`,
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        exports: 'named',
        globals: {
          vue: 'Vue',
        },
      },
    },
  },

  define: {
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
  },
});
