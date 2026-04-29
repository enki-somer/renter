'use client';

import { useState } from 'react';
import { X, Download, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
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

interface LegalDocumentModalProps {
  open: boolean;
  onClose: () => void;
  document: LegalDocKind;
}

export default function LegalDocumentModal({ open, onClose, document: docKind }: LegalDocumentModalProps) {
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [pdfLoading, setPdfLoading] = useState(false);

  if (!open) return null;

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
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4" dir={dir}>
      <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden bg-white border-gray-200 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-b border-gray-100 shrink-0">
          <h2 className={`text-lg font-bold text-gray-900 flex-1 min-w-0 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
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
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-800"
              aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 p-4 md:p-6 space-y-6">
          {sections.map((section, idx) => (
            <article key={idx} className="space-y-2">
              <h3
                className={`text-base font-semibold text-gray-900 ${
                  lang === 'ar' ? 'text-right' : 'text-left'
                }`}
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

        <div className="p-4 border-t border-gray-100 shrink-0 flex justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>
            {lang === 'ar' ? 'إغلاق' : 'Close'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
