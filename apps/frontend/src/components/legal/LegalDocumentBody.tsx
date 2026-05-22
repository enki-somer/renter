'use client';

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  LEGAL_DOC_TITLES,
  PRIVACY_SECTIONS_BILINGUAL,
  TERMS_SECTIONS_BILINGUAL,
  type BilingualSection,
} from '@/content/legal-malakya';
import { downloadLegalPdf } from '@/lib/legalPdf';
import { toast } from 'sonner';

export type LegalDocKind = 'privacy' | 'terms';

interface LegalDocumentBodyProps {
  document: LegalDocKind;
  titleClassName?: string;
  sectionTitleClassName?: string;
}

export default function LegalDocumentBody({
  document: docKind,
  titleClassName = 'text-lg font-bold text-gray-900',
  sectionTitleClassName = 'text-base font-semibold text-gray-900',
}: LegalDocumentBodyProps) {
  const [lang, setLang] = useState<'ar' | 'en'>('en');
  const [pdfLoading, setPdfLoading] = useState(false);

  const titles = LEGAL_DOC_TITLES[docKind];
  const sections: BilingualSection[] =
    docKind === 'privacy' ? PRIVACY_SECTIONS_BILINGUAL : TERMS_SECTIONS_BILINGUAL;

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    try {
      await downloadLegalPdf(docKind);
      toast.success(lang === 'ar' ? 'تم تنزيل الملف' : 'Download started');
    } catch {
      toast.error(lang === 'ar' ? 'تعذّر إنشاء ملف PDF' : 'Could not generate PDF');
    } finally {
      setPdfLoading(false);
    }
  };

  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const title = lang === 'ar' ? titles.ar : titles.en;

  return (
    <div dir={dir}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h2 className={`flex-1 min-w-0 ${titleClassName} ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
          {title}
        </h2>
        <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
          <div
            className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-gray-50"
            role="group"
            aria-label={lang === 'ar' ? 'اللغة' : 'Language'}
          >
            <button
              type="button"
              onClick={() => setLang('ar')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                lang === 'ar' ? 'bg-white shadow text-gray-900' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              العربية
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                lang === 'en' ? 'bg-white shadow text-gray-900' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              English
            </button>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={handleDownloadPdf}
            disabled={pdfLoading}
          >
            {pdfLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {lang === 'ar' ? 'تنزيل PDF' : 'Download PDF'}
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {sections.map((section, idx) => (
          <article key={idx} className="space-y-2">
            <h3
              className={`${sectionTitleClassName} ${lang === 'ar' ? 'text-right' : 'text-left'}`}
            >
              {lang === 'ar' ? section.titleAr : section.titleEn}
            </h3>
            <div
              className={`text-sm text-gray-700 leading-relaxed whitespace-pre-wrap ${
                lang === 'ar' ? 'text-right' : 'text-left'
              }`}
            >
              {lang === 'ar' ? section.bodyAr : section.bodyEn}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
