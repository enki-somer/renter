import { ContractHTMLService } from './contract-html.service';
import * as path from 'path';
import * as fs from 'fs';

// Playwright will be imported dynamically to handle cases where it's not installed
let playwright: any = null;

async function getPlaywright() {
  if (!playwright) {
    try {
      playwright = await import('playwright');
    } catch (error) {
      throw new Error(
        'Playwright is not installed. Please run: npm install playwright && npx playwright install chromium'
      );
    }
  }
  return playwright;
}

export class ContractPDFService {
  /**
   * Generate PDF from HTML string
   */
  static async generatePDFFromHTML(html: string, leaseId: string): Promise<Buffer> {
    const { chromium } = await getPlaywright();
    
    // Launch browser
    const browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();

      // Ensure HTML has proper structure with all styles
      const completeHTML = this.ensureCompleteHTMLStructure(html);

      // Inject Arabic fonts into HTML if they exist
      const htmlWithFonts = this.injectArabicFonts(completeHTML);

      // Inject print fix (orphans/widows) to prevent last lines on new page
      const htmlWithPrintFix = this.injectPrintStyles(htmlWithFonts);

      // Set content
      await page.setContent(htmlWithPrintFix, {
        waitUntil: 'networkidle',
      });

      // Wait for fonts and styles to load
      await page.waitForTimeout(1000);

      // Generate PDF with compact margins for fewer pages
      const pdfBuffer = await page.pdf({
        format: 'A4',
        margin: {
          top: '12mm',
          right: '15mm',
          bottom: '12mm',
          left: '15mm',
        },
        printBackground: true,
        preferCSSPageSize: true,
      });

      return Buffer.from(pdfBuffer);
    } finally {
      await browser.close();
    }
  }

  /**
   * Ensure HTML has complete structure with all styles from template
   */
  private static ensureCompleteHTMLStructure(html: string): string {
    // Check if HTML already has full structure
    if (html.includes('<!doctype html>') && html.includes('<head>') && html.includes('<style>')) {
      return html;
    }

    // Extract body content if it's just a fragment
    let bodyContent = html;
    if (html.includes('<body>')) {
      const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
      if (bodyMatch) {
        bodyContent = bodyMatch[1];
      }
    } else if (html.includes('<div class="page">')) {
      // Extract content from page div
      const pageMatch = html.match(/<div[^>]*class="page"[^>]*>([\s\S]*)<\/div>/i);
      if (pageMatch) {
        bodyContent = pageMatch[1];
      }
    }

    // Get template styles
    const templateStyles = this.getTemplateStyles();

    // Build complete HTML structure
    return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <title>عقد إيجار</title>
  ${templateStyles}
</head>
<body>
<div class="page">
${bodyContent}
</div>
</body>
</html>`;
  }

  /**
   * Get template styles from contract.html
   */
  private static getTemplateStyles(): string {
    return `<style>
    @page { size: A4; margin: 12mm 15mm; }

    body {
      font-family: "Amiri", "Noto Naskh Arabic", "Cairo", serif;
      direction: rtl;
      text-align: right;
      line-height: 1.5;
      font-size: 14px;
      color: #000;
      margin: 0;
      padding: 8px;
      orphans: 3;
      widows: 3;
    }

    .page {
      max-width: 210mm;
      margin: auto;
    }

    h1 {
      text-align: center;
      font-size: 20px;
      margin: 4px 0 6px 0;
      font-weight: bold;
    }
    
    h1 .bismillah {
      display: block;
      font-size: 16px;
      font-weight: bold;
      margin-top: 2px;
      text-align: center !important;
    }

    .center { 
      text-align: center !important;
      margin: 4px 0;
    }
    
    .bismillah {
      text-align: center !important;
      font-weight: bold;
      margin: 4px 0 6px 0;
      display: block !important;
      width: 100% !important;
    }
    
    p.bismillah {
      text-align: center !important;
      margin: 4px 0 6px 0 !important;
    }

    .section-title { 
      font-weight: bold; 
      margin-top: 8px;
      margin-bottom: 4px;
      font-size: 15px;
    }

    .indent { 
      margin-right: 16px; 
    }

    ul, ol { 
      padding-right: 18px;
      margin-right: 16px;
    }

    ul li {
      margin-bottom: 4px;
    }

    ol li {
      margin-bottom: 4px;
    }

    p {
      margin-bottom: 5px;
      text-align: justify;
    }
    
    p.center,
    p.bismillah {
      text-align: center !important;
      margin-left: auto !important;
      margin-right: auto !important;
      width: 100% !important;
      display: block !important;
      direction: rtl !important;
    }

    .signature-section {
      margin-top: 20px;
      padding-top: 12px;
      page-break-inside: avoid;
    }

    .signature-section h3 {
      font-weight: bold;
      margin-bottom: 6px;
    }
  </style>`;
  }

  /**
   * Generate PDF from contract HTML (edited version)
   */
  static async generateContractPDF(leaseId: string, userId?: string, userRole?: string): Promise<Buffer> {
    // Get edited HTML (or filled if edited doesn't exist)
    // Authorization is handled in ContractHTMLService.getContractHTML
    const html = await ContractHTMLService.getContractHTML(leaseId, 'edited', userId, userRole);
    
    return await this.generatePDFFromHTML(html, leaseId);
  }

  /**
   * Inject print styles: prevent orphaned lines + compact layout for fewer pages
   */
  private static injectPrintStyles(html: string): string {
    const printFix = `<style>
      body { orphans: 3; widows: 3; padding: 8px !important; line-height: 1.5 !important; font-size: 14px !important; }
      .page { padding: 0 !important; }
      h1 { margin: 4px 0 6px 0 !important; }
      h1 .bismillah { margin-top: 2px !important; font-size: 16px !important; }
      .bismillah, p.bismillah { margin: 4px 0 6px 0 !important; }
      .section-title { margin-top: 8px !important; margin-bottom: 4px !important; font-size: 15px !important; }
      p { margin-bottom: 5px !important; }
      ul li, ol li { margin-bottom: 4px !important; }
      .signature-section { margin-top: 20px !important; padding-top: 12px !important; page-break-inside: avoid; }
      .signature-section h3 { margin-bottom: 6px !important; }
    </style>`;
    if (html.includes('</head>')) {
      return html.replace('</head>', `${printFix}</head>`);
    }
    return html;
  }

  /**
   * Inject Arabic fonts into HTML via @font-face
   */
  private static injectArabicFonts(html: string): string {
    // Check if fonts directory exists
    const fontsDir = path.resolve(__dirname, '../../public/fonts');
    const fontFaceCSS: string[] = [];

    // Font files that might exist
    const fontFiles = [
      { name: 'Amiri', file: 'Amiri-Regular.ttf', weight: '400' },
      { name: 'Noto Naskh Arabic', file: 'NotoNaskhArabic-Regular.ttf', weight: '400' },
      { name: 'Cairo', file: 'Cairo-Regular.ttf', weight: '400' },
    ];

    // Try to inject fonts if they exist
    for (const font of fontFiles) {
      const fontPath = path.join(fontsDir, font.file);
      if (fs.existsSync(fontPath)) {
        // Convert to base64 for embedding
        const fontBuffer = fs.readFileSync(fontPath);
        const base64Font = fontBuffer.toString('base64');
        const fontFormat = font.file.endsWith('.ttf') ? 'truetype' : 'opentype';
        
        fontFaceCSS.push(`
          @font-face {
            font-family: "${font.name}";
            src: url(data:font/${fontFormat};charset=utf-8;base64,${base64Font}) format("${fontFormat}");
            font-weight: ${font.weight};
            font-style: normal;
            font-display: swap;
          }
        `);
      }
    }

    // If no custom fonts found, rely on system fonts
    if (fontFaceCSS.length === 0) {
      // Add fallback font-face declarations that will use system fonts
      fontFaceCSS.push(`
        @font-face {
          font-family: "Amiri";
          src: local("Amiri"), local("Amiri-Regular");
          font-weight: 400;
          font-style: normal;
        }
        @font-face {
          font-family: "Noto Naskh Arabic";
          src: local("Noto Naskh Arabic"), local("NotoNaskhArabic-Regular");
          font-weight: 400;
          font-style: normal;
        }
        @font-face {
          font-family: "Cairo";
          src: local("Cairo"), local("Cairo-Regular");
          font-weight: 400;
          font-style: normal;
        }
      `);
    }

    // Inject font-face CSS into HTML head
    const fontStyleTag = `<style>${fontFaceCSS.join('\n')}</style>`;
    
    // Insert before closing </head> tag, or at the beginning if no head tag
    if (html.includes('</head>')) {
      return html.replace('</head>', `${fontStyleTag}</head>`);
    } else if (html.includes('<head>')) {
      return html.replace('<head>', `<head>${fontStyleTag}`);
    } else {
      // If no head tag, add it
      return html.replace('<html', `<html><head>${fontStyleTag}</head>`);
    }
  }
}

