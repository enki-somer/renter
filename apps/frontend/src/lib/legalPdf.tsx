'use client';

/**
 * Bilingual legal PDF: Arabic sections first, then English (same order).
 * Uses Noto fonts from /public/fonts and arabic-reshaper so Arabic joins correctly in the PDF engine.
 */

import React from 'react';
import { Document, Page, Text, View, Font, StyleSheet, pdf } from '@react-pdf/renderer';
import ArabicReshaper from 'arabic-reshaper';
import {
  LEGAL_DOC_TITLES,
  PRIVACY_SECTIONS_BILINGUAL,
  TERMS_SECTIONS_BILINGUAL,
  OPERATOR_NAME_AR,
  OPERATOR_NAME_EN,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  type BilingualSection,
} from '@/content/legal-malakya';

let fontsReady = false;

export function ensureLegalPdfFontsRegistered(origin: string): void {
  if (fontsReady) return;
  const base = origin.replace(/\/$/, '');
  Font.register({
    family: 'NotoSansArabic',
    src: `${base}/fonts/NotoSansArabic-Regular.ttf`,
  });
  Font.register({
    family: 'NotoSans',
    src: `${base}/fonts/NotoSans-Regular.ttf`,
  });
  fontsReady = true;
}

function shapeAr(text: string): string {
  return ArabicReshaper.convertArabic(text);
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingBottom: 56,
    paddingHorizontal: 48,
    fontSize: 9,
    color: '#111827',
  },
  docTitle: {
    fontSize: 16,
    marginBottom: 4,
    fontFamily: 'NotoSansArabic',
    textAlign: 'right',
  },
  docTitleEn: {
    fontSize: 16,
    marginBottom: 16,
    fontFamily: 'NotoSans',
    textAlign: 'left',
  },
  meta: {
    fontSize: 8,
    marginBottom: 16,
    fontFamily: 'NotoSansArabic',
    textAlign: 'right',
    color: '#4b5563',
  },
  metaEn: {
    fontSize: 8,
    marginBottom: 20,
    fontFamily: 'NotoSans',
    textAlign: 'left',
    color: '#4b5563',
  },
  partLabel: {
    fontSize: 11,
    marginTop: 8,
    marginBottom: 10,
    fontFamily: 'NotoSansArabic',
    textAlign: 'right',
    color: '#1f2937',
  },
  partLabelEn: {
    fontSize: 11,
    marginTop: 8,
    marginBottom: 10,
    fontFamily: 'NotoSans',
    textAlign: 'left',
    color: '#1f2937',
  },
  h2Ar: {
    fontSize: 11,
    marginTop: 10,
    marginBottom: 6,
    fontFamily: 'NotoSansArabic',
    textAlign: 'right',
  },
  bodyAr: {
    fontSize: 9,
    lineHeight: 1.55,
    marginBottom: 8,
    fontFamily: 'NotoSansArabic',
    textAlign: 'right',
  },
  h2En: {
    fontSize: 11,
    marginTop: 10,
    marginBottom: 6,
    fontFamily: 'NotoSans',
    textAlign: 'left',
  },
  bodyEn: {
    fontSize: 9,
    lineHeight: 1.5,
    marginBottom: 8,
    fontFamily: 'NotoSans',
    textAlign: 'left',
  },
});

function ParagraphsAr({ text }: { text: string }) {
  const chunks = text.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
  return (
    <>
      {chunks.map((para, i) => (
        <Text key={i} style={styles.bodyAr}>
          {shapeAr(para)}
        </Text>
      ))}
    </>
  );
}

function ParagraphsEn({ text }: { text: string }) {
  const chunks = text.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
  return (
    <>
      {chunks.map((para, i) => (
        <Text key={i} style={styles.bodyEn}>
          {para}
        </Text>
      ))}
    </>
  );
}

function BilingualLegalPdf({
  titleAr,
  titleEn,
  sections,
}: {
  titleAr: string;
  titleEn: string;
  sections: BilingualSection[];
}) {
  const metaAr = `${OPERATOR_NAME_AR} (${OPERATOR_NAME_EN}) — ${CONTACT_EMAIL} — ${CONTACT_PHONE}`;
  const metaEn = `${OPERATOR_NAME_EN} (${OPERATOR_NAME_AR}) — ${CONTACT_EMAIL} — ${CONTACT_PHONE}`;

  return (
    <Document
      title={`${titleEn} / ${titleAr}`}
      author={OPERATOR_NAME_EN}
      language="ar"
    >
      <Page size="A4" style={styles.page} wrap>
        <Text style={styles.docTitle}>{shapeAr(titleAr)}</Text>
        <Text style={styles.docTitleEn}>{titleEn}</Text>
        <Text style={styles.meta}>{shapeAr(metaAr)}</Text>
        <Text style={styles.metaEn}>{metaEn}</Text>

        <Text style={styles.partLabel}>{shapeAr('النسخة العربية')}</Text>
        {sections.map((s, idx) => (
          <View key={`ar-${idx}`} wrap>
            <Text style={styles.h2Ar}>{shapeAr(s.titleAr)}</Text>
            <ParagraphsAr text={s.bodyAr} />
          </View>
        ))}

        <View break />
        <Text style={styles.partLabelEn}>English version</Text>
        {sections.map((s, idx) => (
          <View key={`en-${idx}`} wrap>
            <Text style={styles.h2En}>{s.titleEn}</Text>
            <ParagraphsEn text={s.bodyEn} />
          </View>
        ))}
      </Page>
    </Document>
  );
}

export async function downloadLegalPdf(kind: 'privacy' | 'terms'): Promise<void> {
  if (typeof window === 'undefined') return;
  const origin = window.location.origin;
  ensureLegalPdfFontsRegistered(origin);

  const titles = LEGAL_DOC_TITLES[kind];
  const sections = kind === 'privacy' ? PRIVACY_SECTIONS_BILINGUAL : TERMS_SECTIONS_BILINGUAL;

  const doc = (
    <BilingualLegalPdf titleAr={titles.ar} titleEn={titles.en} sections={sections} />
  );

  const blob = await pdf(doc).toBlob();
  const fileName =
    kind === 'privacy'
      ? 'Al-Malakya-Privacy-Policy-bilingual.pdf'
      : 'Al-Malakya-Terms-of-Use-bilingual.pdf';

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
