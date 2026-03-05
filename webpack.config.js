import path from 'path';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
  // Точка входа: главный JS-файл, с которого всё начинается
  entry: './src/js/Trello.js',
  
  // Точка выхода: куда и как складывать результат
  output: {
    filename: 'main.js',
    path: path.resolve(__dirname, 'dist'),
    clean: true, // очищать папку dist перед каждой сборкой
  },
  
  // Настройки для сервера разработки
  devServer: {
    static: './dist',
    port: 8080,
    open: true,
    hot: true, // горячая перезагрузка модулей
  },
  
  // Модули и правила обработки разных типов файлов
  module: {
    rules: [
      {
        test: /\.js$/, // для всех .js файлов
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader', // используем Babel
          options: {
            presets: [
              ['@babel/preset-env', {
                modules: false,
                targets: {
                  browsers: ['last 2 Chrome versions']
                }
              }]
            ],
            sourceType: 'module',
          },
        },
      },
      {
        test: /\.css$/, // для всех .css файлов
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif)$/i, // для картинок
        type: 'asset/resource',
      },
    ],
  },
  
  // Плагины расширяют возможности Webpack
  plugins: [
    new HtmlWebpackPlugin({
      template: './src/index.html',
    }),
  ],
  
  // Указываем, что мы работаем с модулями
  resolve: {
    extensions: ['.js'],
  },
};