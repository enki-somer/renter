const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const sizes = [16, 32, 180, 192, 512];
const inputSvg = path.join(__dirname, '../src/app/icon.svg');
const outputDir = path.join(__dirname, '../public');
const appDir = path.join(__dirname, '../src/app');
const transparent = { r: 0, g: 0, b: 0, alpha: 0 };
const brand = { r: 109, g: 22, b: 37, alpha: 1 };

function pngToIco(pngBuffer, width, height) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);

  const entry = Buffer.alloc(16);
  entry.writeUInt8(width >= 256 ? 0 : width, 0);
  entry.writeUInt8(height >= 256 ? 0 : height, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(pngBuffer.length, 8);
  entry.writeUInt32LE(22, 12);

  return Buffer.concat([header, entry, pngBuffer]);
}

async function logoOnCanvas(width, height, logoRatio, fill) {
  const logoSize = Math.floor(Math.min(width, height) * logoRatio);
  const svg = fs
    .readFileSync(inputSvg, 'utf8')
    .replace(/#5a121e/gi, fill)
    .replace(/#6d1625/gi, fill);

  const logo = await sharp(Buffer.from(svg))
    .resize(logoSize, logoSize, {
      fit: 'contain',
      background: brand,
    })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: brand,
    },
  })
    .composite([{ input: logo, gravity: 'center' }])
    .png();
}

async function generateIcons() {
  try {
    if (!fs.existsSync(inputSvg)) {
      console.error('SVG file not found:', inputSvg);
      process.exit(1);
    }

    for (const size of sizes) {
      const outputPath = path.join(outputDir, `icon-${size}x${size}.png`);
      const iconSize = Math.floor(size * 0.8);

      await sharp(inputSvg)
        .resize(iconSize, iconSize, {
          fit: 'contain',
          background: transparent,
        })
        .extend({
          top: Math.floor((size - iconSize) / 2),
          bottom: Math.ceil((size - iconSize) / 2),
          left: Math.floor((size - iconSize) / 2),
          right: Math.ceil((size - iconSize) / 2),
          background: transparent,
        })
        .png()
        .toFile(outputPath);

      console.log(`Generated: icon-${size}x${size}.png`);
    }

    fs.copyFileSync(inputSvg, path.join(outputDir, 'icon.svg'));
    console.log('Copied: icon.svg');

    const ogLandscape = path.join(outputDir, 'og-image.png');
    await (await logoOnCanvas(1200, 630, 0.62, '#ffffff')).toFile(ogLandscape);
    console.log('Generated: og-image.png');

    const ogSquare = path.join(outputDir, 'og-logo.png');
    await (await logoOnCanvas(1200, 1200, 0.62, '#ffffff')).toFile(ogSquare);
    console.log('Generated: og-logo.png');

    const appIcon = path.join(appDir, 'icon.png');
    await (await logoOnCanvas(512, 512, 0.72, '#ffffff')).toFile(appIcon);
    console.log('Generated: src/app/icon.png');

    const appleIcon = path.join(appDir, 'apple-icon.png');
    await (await logoOnCanvas(180, 180, 0.72, '#ffffff')).toFile(appleIcon);
    console.log('Generated: src/app/apple-icon.png');

    const faviconPng = await (
      await logoOnCanvas(48, 48, 0.78, '#ffffff')
    ).toBuffer();
    fs.writeFileSync(path.join(outputDir, 'favicon.ico'), pngToIco(faviconPng, 48, 48));
    fs.writeFileSync(path.join(appDir, 'favicon.ico'), pngToIco(faviconPng, 48, 48));
    console.log('Generated: favicon.ico');

    console.log('All icons generated successfully!');
  } catch (error) {
    console.error('Error generating icons:', error);
    process.exit(1);
  }
}

generateIcons();
