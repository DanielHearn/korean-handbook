const { defineConfig } = require('@vue/cli-service');

module.exports = defineConfig({
  transpileDependencies: true,
  publicPath: process.env.NODE_ENV === 'production' ? '/korean-handbook/' : '/',
  chainWebpack: (config) => {
    // The dev server keeps assets in memory. On Windows, webpack 5.114 compares
    // those in-memory paths with output.path and warns about every file, so
    // allow them for dev builds only. Production builds keep the default check.
    if (process.env.NODE_ENV !== 'production') {
      config.output.set('allowOutside', true);
    }
  },
});
