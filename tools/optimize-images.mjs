// Сборка картинок сайта: оригиналы фотосъёмки → webp в assets/img/
// Запуск: node optimize-images.mjs (из папки tools/)
import sharp from 'sharp';
import { mkdir, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PHOTOS = path.join(ROOT, 'Разные фото');
const COLOR = path.join(ROOT, 'Цвет');
const GABARIT = 'E:/Projects/Gabarit';
const OUT = path.join(ROOT, 'assets', 'img');

// Отбор кадров — только папка «Цвет» (правка заказчика). slug — имя файла на сайте.
// Имена photo-* вместо прежних hero-*/gallery-* — чтобы кэш Pages не отдал старые картинки.
const SELECTION = [
  // hero: лучница на изготовке — единственный крупный портретный кадр серии
  { src: [COLOR, 'DSC02748.JPG'], slug: 'photo-hero', widths: [1280, 1920, 2560] },
  // галерея: чередование портретных и общих планов
  { src: [COLOR, 'DSC02440.JPG'], slug: 'photo-01', widths: [800, 1600] },
  { src: [COLOR, 'DSC02772.JPG'], slug: 'photo-02', widths: [800, 1600] },
  { src: [COLOR, 'DSC02532.JPG'], slug: 'photo-03', widths: [800, 1600] },
  { src: [COLOR, 'DSC02786.JPG'], slug: 'photo-04', widths: [800, 1600] },
  { src: [COLOR, 'DSC02784.JPG'], slug: 'photo-05', widths: [800, 1600] },
  { src: [COLOR, 'DSC02787.JPG'], slug: 'photo-06', widths: [800, 1600] },
];

// Скриншоты приложения (уже webp, только копируем)
const SCREENS = ['01-home', '07-counter', '12-celebration'];

await mkdir(OUT, { recursive: true });

for (const { src, slug, widths } of SELECTION) {
  const input = path.join(...src);
  for (const w of widths) {
    const out = path.join(OUT, `${slug}-${w}.webp`);
    const info = await sharp(input)
      .rotate() // EXIF-ориентация
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(out);
    console.log(`${slug}-${w}.webp  ${Math.round(info.size / 1024)} КБ  ${info.width}×${info.height}`);
  }
}

// Скриншоты приложения
for (const name of SCREENS) {
  await copyFile(path.join(GABARIT, 'presentation/v2/assets', `${name}.webp`), path.join(OUT, `screen-${name}.webp`));
  console.log(`screen-${name}.webp скопирован`);
}

// Логотип-знак
await copyFile(path.join(GABARIT, 'presentation/assets/card-logo.webp'), path.join(OUT, 'logo.webp'));
console.log('logo.webp скопирован');

// Favicon из векторного исходника
const svg = path.join(GABARIT, 'gabarit-tracker/assets/icon-source.svg');
await copyFile(svg, path.join(OUT, 'favicon.svg'));
for (const [size, name] of [[32, 'favicon-32.png'], [180, 'apple-touch-icon.png']]) {
  await sharp(svg, { density: 300 }).resize(size, size).png().toFile(path.join(OUT, name));
  console.log(`${name} сгенерирован`);
}

console.log('Готово.');
