'use client';

import Link from 'next/link';
import LegalDocumentBody, { type LegalDocKind } from '@/components/legal/LegalDocumentBody';
import { LEGAL_DOC_TITLES } from '@/content/legal-malakya';

export type { LegalDocKind };

interface LegalDocumentViewProps {
  document: LegalDocKind;
}

export default function LegalDocumentView({ document: docKind }: LegalDocumentViewProps) {
  const otherDoc = docKind === 'privacy' ? 'terms' : 'privacy';
  const otherTitles = LEGAL_DOC_TITLES[otherDoc];
  const otherHref = docKind === 'privacy' ? '/terms' : '/privacy';

  return (
    <div className="min-h-screen bg-gray-50" dir="ltr">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-6 md:py-12">
        <header className="mb-6">
          <p className="text-sm font-medium text-primary">Al-Malakya · الملكية</p>
        </header>

        <main className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
          <LegalDocumentBody
            document={docKind}
            titleClassName="text-2xl font-bold text-gray-900 md:text-3xl"
            sectionTitleClassName="text-base font-semibold text-gray-900 md:text-lg"
          />
        </main>

        <footer className="mt-8 text-center text-sm text-gray-500">
          <Link href={otherHref} className="font-semibold text-primary underline-offset-2 hover:underline">
            {otherTitles.en} · {otherTitles.ar}
          </Link>
        </footer>
      </div>
    </div>
  );
}
