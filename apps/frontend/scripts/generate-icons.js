const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const sizes = [16, 32, 180, 192, 512];
const inputSvg = path.join(__dirname, '../src/app/icon.svg');
const outputDir = path.join(__dirname, '../public');
const transparent = { r: 0, g: 0, b: 0, alpha: 0 };

async function generateIcons() {
  try {
    // Check if SVG exists
    if (!fs.existsSync(inputSvg)) {
      console.error('SVG file not found:', inputSvg);
      process.exit(1);
    }

    // Generate icons for each size
    for (const size of sizes) {
      const outputPath = path.join(outputDir, `icon-${size}x${size}.png`);
      
      // Calculate icon size with padding (80% of canvas = 20% padding)
      const iconSize = Math.floor(size * 0.8);
      
      await sharp(inputSvg)
        .resize(iconSize, iconSize, {
          fit: 'contain',
          background: transparent
        })
        .extend({
          top: Math.floor((size - iconSize) / 2),
          bottom: Math.ceil((size - iconSize) / 2),
          left: Math.floor((size - iconSize) / 2),
          right: Math.ceil((size - iconSize) / 2),
          background: transparent
        })
        .png()
        .toFile(outputPath);
      
      console.log(`Generated: icon-${size}x${size}.png`);
    }

    fs.copyFileSync(inputSvg, path.join(outputDir, 'icon.svg'));
    console.log('Copied: icon.svg');
    console.log('All icons generated successfully!');
  } catch (error) {
    console.error('Error generating icons:', error);
    process.exit(1);
  }
}

generateIcons();


