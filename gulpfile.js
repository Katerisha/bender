import gulp from 'gulp';
import babel from 'gulp-babel';
import prefix from 'gulp-autoprefixer';
import sassLib from 'gulp-sass';
import cleanCSS from 'gulp-clean-css';
import rename from 'gulp-rename';
import uglify from 'gulp-uglify';
import concat from 'gulp-concat';
import plumber from 'gulp-plumber';
import concatCss from 'gulp-concat-css';
import browserSync from 'browser-sync';
import nunjucks from 'gulp-nunjucks';
import prettify from 'gulp-html-prettify';
import data from 'gulp-data';
import fs from 'fs';
import dartSass from 'sass';

// Для iconfont используем динамический импорт
const iconfontModule = await import('gulp-iconfont');
const iconfontCssModule = await import('gulp-iconfont-css');

const iconfont = iconfontModule.default;
const iconfontCss = iconfontCssModule.default;
const fontName = 'Icons';

const reload = browserSync.reload;
// const sass = sassLib(require('sass'));
const sass = sassLib(dartSass);

// ----------------- Icon Fonts -----------------
export const iconFonts = () => {
  return gulp.src(['app/i/icons/*.svg'])
    .pipe(iconfontCss({
      fontName: fontName,
      path: 'app/sass/iconfont/_icons.scss',
      targetPath: '../sass/icons/_icons.scss',
      fontPath: '../fonts/'
    }))
    .pipe(iconfont({
      fontName: fontName,
      formats: ['ttf', 'eot', 'woff', 'woff2', 'svg'],
      normalize: true,
      fontHeight: 1001,
      centerHorizontally: true
    }))
    .pipe(gulp.dest('app/fonts/'));
};

// ----------------- HTML -----------------
export const html = () => {
  return gulp.src('app/html/*.+(html|njk|twig)')
    .pipe(data(() => JSON.parse(fs.readFileSync('./app/html/data/data.json'))))
    .pipe(nunjucks.compile())
    .pipe(prettify({ indent_size: 2 }))
    .pipe(gulp.dest('./dist'))
    .pipe(reload({ stream: true }));
};

// ----------------- Styles -----------------
export const style = () => {
  return gulp.src('app/sass/**/*.scss')
    .pipe(plumber())
    .pipe(sass({ outputStyle: 'expanded' }).on('error', sass.logError))
    .pipe(prefix('last 10 versions'))
    .pipe(gulp.dest('dist/css/'))
    .pipe(cleanCSS())
    .pipe(rename({ suffix: ".min" }))
    .pipe(gulp.dest('dist/css/'))
    .pipe(reload({ stream: true }));
};

// ----------------- Style libs -----------------
export const styleLibs = () => {
  return gulp.src(['./node_modules/@fancyapps/fancybox/dist/jquery.fancybox.css'])
    .pipe(concatCss("lib.min.css"))
    .pipe(cleanCSS())
    .pipe(gulp.dest('dist/css/'));
};

// ----------------- JS -----------------
export const js = () => {
  return gulp.src('app/js/main.js')
    .pipe(babel({ presets: ['@babel/preset-env'] }))
    .pipe(plumber())
    .pipe(gulp.dest('dist/js/'))
    .pipe(uglify())
    .pipe(rename("main.min.js"))
    .pipe(gulp.dest('dist/js/'))
    .pipe(reload({ stream: true }));
};

// ----------------- JS libs -----------------
export const jsLibs = () => {
  return gulp.src([
    'node_modules/jquery/dist/jquery.min.js',
    './node_modules/@fancyapps/fancybox/dist/jquery.fancybox.js',
    'node_modules/inputmask/dist/jquery.inputmask.js',
  ])
    .pipe(concat("lib.min.js"))
    .pipe(gulp.dest('dist/js/'));
};

// ----------------- Copy -----------------
export const copy = () => {
  return gulp.src([
    'app/fonts/**/*',
    'app/images/**/*',
    'app/sass/**/*',
    'app/i/**/*',
  ], { base: 'app' })
    .pipe(gulp.dest('dist'))
    .pipe(browserSync.stream({ once: true }));
};

// ----------------- Server -----------------
export const server = () => {
  browserSync.init(['app/sass/**/*.scss'], {
    ui: false,
    notify: false,
    server: { baseDir: 'dist' }
  });
};

// ----------------- Watch -----------------
export const watch = () => {
  gulp.watch('app/html/**/*.+(html|njk|twig)', html);
  gulp.watch('app/sass/**/*.scss', style);
  gulp.watch('app/js/**/*.js', js);
  gulp.watch(['app/fonts/**/*','app/images/**/*'], copy);
};

// ----------------- Default -----------------
export default gulp.series(
  gulp.parallel(html, style, js, styleLibs, jsLibs, copy),
  gulp.parallel(watch, server)
);