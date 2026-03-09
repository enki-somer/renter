'use client';

import { useState, useCallback } from 'react';
import { FileText, ZoomIn, PrinterCheck } from 'lucide-react';
import { ImageLightbox, DocCard } from '../renter/RenterDocumentsView';
import { RenterDocument } from '../../types';

function printAllOwnerDocuments(docs: RenterDocument[], ownerName: string) {
  const w = window.open('', '_blank');
  if (!w) return;
  const items = docs
    .map((d) =>
      d.mime_type === 'application/pdf'
        ? `<div class="pg"><div class="dt">${d.name}</div><embed src="${d.data}" type="application/pdf" width="100%" height="560px"></div>`
        : `<div class="pg"><div class="dt">${d.name}</div><img src="${d.data}"></div>`
    )
    .join('');
  w.document.write(`<!DOCTYPE html><html dir="rtl"><head><title>مستندات المالك - ${ownerName}</title>
<style>body{margin:0;padding:20px;font-family:sans-serif;background:#fff;direction:rtl}
h2{font-size:16px;color:#0f172a;margin-bottom:4px}.meta{font-size:12px;color:#94a3b8;margin-bottom:24px}
.pg{page-break-after:always;margin-bottom:32px}.dt{font-size:13px;font-weight:600;color:#1e293b;
margin-bottom:8px;padding-bottom:6px;border-bottom:2px solid #e2e8f0}img{max-width:100%;display:block}
.btn{display:inline-flex;align-items:center;gap:8px;margin-bottom:20px;padding:8px 18px;
background:#1d4ed8;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:13px}
@media print{.btn{display:none}}</style></head>
<body><button class="btn" onclick="window.print()">🖨 طباعة الكل</button>
<h2>مستندات المالك</h2><div class="meta">${ownerName}</div>
${items}<script>window.onload=()=>window.print()</script></body></html>`);
  w.document.close();
}

interface OwnerDocumentsViewProps {
  documents: RenterDocument[];
  ownerName: string;
  onRemove?: (index: number) => void;
  showPrintAll?: boolean;
  headerAction?: React.ReactNode;
  /** Grid class for doc cards, e.g. "grid-cols-4" for larger cards */
  gridCols?: string;
}

export default function OwnerDocumentsView({
  documents,
  ownerName,
  onRemove,
  showPrintAll = false,
  headerAction,
  gridCols = 'grid-cols-5',
}: OwnerDocumentsViewProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const imageDocs = documents.filter((d) => d.mime_type.startsWith('image/'));
  let imgCounter = 0;
  const docsWithIdx = documents.map((d) => ({
    d,
    imgIdx: d.mime_type.startsWith('image/') ? imgCounter++ : -1,
  }));

  const handleViewImage = useCallback((idx: number) => setLightboxIndex(idx), []);

  return (
    <>
      <div className="flex items-center justify-between mb-5">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">المستندات</span>
        {documents.length > 0 && (
          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full text-[10px] font-bold">
            {documents.length}
          </span>
        )}
        <div className="flex items-center gap-2">
          {headerAction}
          {showPrintAll && documents.length > 1 && (
            <button
              type="button"
              onClick={() => printAllOwnerDocuments(documents, ownerName)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors border border-slate-200"
            >
              <PrinterCheck className="w-3.5 h-3.5" /> طباعة الكل
            </button>
          )}
        </div>
      </div>

      {documents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 bg-slate-50 min-h-[140px]">
          <FileText className="w-9 h-9 mb-2 opacity-30" />
          <p className="text-sm font-medium">لا توجد مستندات مرفقة</p>
        </div>
      ) : (
        <div className={`grid ${gridCols} gap-3 sm:gap-4`}>
          {docsWithIdx.map(({ d, imgIdx }, i) => (
            <DocCard
              key={i}
              doc={d}
              imageIndex={imgIdx}
              onViewImage={handleViewImage}
              onRemove={onRemove ? () => onRemove(i) : undefined}
            />
          ))}
        </div>
      )}

      {lightboxIndex !== null && imageDocs.length > 0 && (
        <ImageLightbox docs={imageDocs} startIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />
      )}
    </>
  );
}
