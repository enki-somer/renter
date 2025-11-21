const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const sizes = [192, 512];
const inputSvg = path.join(__dirname, '../public/logo/queen.svg');
const outputDir = path.join(__dirname, '../public');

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
      
      await sharp(inputSvg)
        .resize(size, size, {
          fit: 'contain',
          background: { r: 20, g: 20, b: 20, alpha: 1 } // Dark background matching theme
        })
        .png()
        .toFile(outputPath);
      
      console.log(`Generated: icon-${size}x${size}.png`);
    }

    console.log('All icons generated successfully!');
  } catch (error) {
    console.error('Error generating icons:', error);
    process.exit(1);
  }
}

generateIcons();


