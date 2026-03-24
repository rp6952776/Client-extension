const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');

const isProduction = process.env.NODE_ENV === 'production';

module.exports = {
  // ─── Entry Point ───────────────────────────────────────────────
  entry: './src/index.js',

  // ─── Output ────────────────────────────────────────────────────
  output: {
    path: path.resolve(__dirname, 'build/static'),
    filename: 'js/main.[contenthash].js',
    clean: true,
  },

  // ─── Mode ──────────────────────────────────────────────────────
  mode: isProduction ? 'production' : 'development',

  // ─── Devtool ───────────────────────────────────────────────────
  devtool: isProduction ? false : 'source-map',

  // ─── Resolve ───────────────────────────────────────────────────
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },

  // ─── Module Rules ──────────────────────────────────────────────
  module: {
    rules: [
      // JS / JSX / TS / TSX → Babel
      {
        test: /\.(js|jsx|ts|tsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              ['@babel/preset-env', { targets: '> 0.25%, not dead' }],
              ['@babel/preset-react', { runtime: 'automatic' }],
              '@babel/preset-typescript',
            ],
            plugins: [
              '@babel/plugin-proposal-class-properties',
              '@babel/plugin-transform-optional-chaining',
            ],
          },
        },
      },

      // CSS / SCSS
      {
        test: /\.(css|scss|sass)$/,
        use: [
          'style-loader',   // ✅ injects CSS into DOM
          'css-loader',
          'sass-loader',
        ],
      },

      // Images
      {
        test: /\.(png|jpg|jpeg|gif|svg|webp|ico)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'images/[name].[hash][ext]',
        },
      },

      // Fonts
      {
        test: /\.(woff|woff2|eot|ttf|otf)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'fonts/[name].[hash][ext]',
        },
      },
    ],
  },

  // ─── Plugins ───────────────────────────────────────────────────
  plugins: [
    new MiniCssExtractPlugin({
      filename: 'css/main.[contenthash].css',
    }),
  ],

  // ─── Optimization ──────────────────────────────────────────────
  optimization: {
    minimize: isProduction,
    minimizer: [
      new TerserPlugin({
        terserOptions: {
          compress: { drop_console: isProduction },
        },
      }),
      new CssMinimizerPlugin(),
    ],
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all',
        },
      },
    },
  },

  // ─── Dev Server ────────────────────────────────────────────────
  devServer: {
    static: path.resolve(__dirname, 'build/static'),
    port: 3000,
    hot: true,
    open: true,
    historyApiFallback: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },

  // ─── Performance ───────────────────────────────────────────────
  performance: {
    hints: isProduction ? 'warning' : false,
    maxAssetSize: 500000,
    maxEntrypointSize: 500000,
  },
};