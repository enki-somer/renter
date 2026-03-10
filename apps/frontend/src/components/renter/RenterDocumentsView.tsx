'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, FileText, ZoomIn, Printer, PrinterCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { RenterDocument } from '../../types';

// ─── Print helpers ────────────────────────────────────────────────────────────

export function printSingleDocument(doc: RenterDocument) {
  const w = window.open('', '_blank');
  if (!w) return;
  if (doc.mime_type === 'application/pdf') {
    w.document.write(`<!DOCTYPE html><html><head><title>${doc.name}</title>
<style>html,body{margin:0;height:100%}embed{width:100%;height:100vh}</style></head>
<body><embed src="${doc.data}" type="application/pdf" width="100%" height="100%"></body></html>`);
  } else {
    w.document.write(`<!DOCTYPE html><html><head><title>${doc.name}</title>
<style>body{margin:0;display:flex;flex-direction:column;align-items:center;background:#fff;font-family:sans-serif}
.lbl{padding:10px;font-size:13px;color:#64748b}img{max-width:100%;object-fit:contain}
@media print{.lbl{display:none}}</style></head>
<body><p class="lbl">${doc.name}</p><img src="${doc.data}" onload="window.print()"></body></html>`);
  }
  w.document.close();
}

export function printAllDocuments(docs: RenterDocument[], renterName: string) {
  const w = window.open('', '_blank');
  if (!w) return;
  const items = docs
    .map((d) =>
      d.mime_type === 'application/pdf'
        ? `<div class="pg"><div class="dt">${d.name}</div><embed src="${d.data}" type="application/pdf" width="100%" height="560px"></div>`
        : `<div class="pg"><div class="dt">${d.name}</div><img src="${d.data}"></div>`
    )
    .join('');
  w.document.write(`<!DOCTYPE html><html dir="rtl"><head><title>مستندات - ${renterName}</title>
<style>body{margin:0;padding:20px;font-family:sans-serif;background:#fff;direction:rtl}
h2{font-size:16px;color:#0f172a;margin-bottom:4px}.meta{font-size:12px;color:#94a3b8;margin-bottom:24px}
.pg{page-break-after:always;margin-bottom:32px}.dt{font-size:13px;font-weight:600;color:#1e293b;
margin-bottom:8px;padding-bottom:6px;border-bottom:2px solid #e2e8f0}img{max-width:100%;display:block}
.btn{display:inline-flex;align-items:center;gap:8px;margin-bottom:20px;padding:8px 18px;
background:#1d4ed8;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:13px}
@media print{.btn{display:none}}</style></head>
<body><button class="btn" onclick="window.print()">🖨 طباعة الكل</button>
<h2>مستندات المستأجر</h2><div class="meta">${renterName}</div>
${items}<script>window.onload=()=>window.print()</script></body></html>`);
  w.document.close();
}

export function openPdf(doc: RenterDocument) {
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(`<!DOCTYPE html><html><head><title>${doc.name}</title>
<style>html,body{margin:0;height:100%}embed{width:100%;height:100vh}</style></head>
<body><embed src="${doc.data}" type="application/pdf" width="100%" height="100%"></body></html>`);
  w.document.close();
}

// ─── Image Lightbox ────────────────────────────────────────────────────────────

export function ImageLightbox({
  docs,
  startIndex,
  onClose,
}: {
  docs: RenterDocument[];
  startIndex: number;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(startIndex);
  const doc = docs[idx];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/92 z-[80] flex flex-col"
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-5 py-3 shrink-0" onClick={(e) => e.stopPropagation()}>
        <span className="text-white/80 text-sm font-medium truncate max-w-[60%]">{doc?.name}</span>
        <div className="flex items-center gap-2">
          {docs.length > 1 && (
            <span className="text-white/40 text-xs">
              {idx + 1} / {docs.length}
            </span>
          )}
          <button
            onClick={() => doc && printSingleDocument(doc)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5" /> طباعة
          </button>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center px-14 pb-6 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {doc && (
          <motion.img
            key={idx}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.15 }}
            src={doc.data}
            alt={doc.name}
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
          />
        )}
      </div>
      {idx > 0 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIdx((i) => i - 1);
          }}
          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
      {idx < docs.length - 1 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIdx((i) => i + 1);
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
    </motion.div>
  );
}

// ─── Doc card ─────────────────────────────────────────────────────────────────

export function DocCard({
  doc,
  imageIndex,
  onViewImage,
  onRemove,
}: {
  doc: RenterDocument;
  imageIndex: number;
  onViewImage: (i: number) => void;
  onRemove?: () => void;
}) {
  const isImage = doc.mime_type.startsWith('image/');
  return (
    <div className="flex flex-col min-w-[120px] rounded-xl border border-slate-200 overflow-hidden bg-white shadow-sm hover:shadow-md hover:border-blue-300 transition-all group">
      <div
        className={`h-20 flex items-center justify-center overflow-hidden bg-slate-50 relative ${isImage ? 'cursor-zoom-in' : ''}`}
        onClick={() => isImage && onViewImage(imageIndex)}
      >
        {isImage ? (
          <>
            <img src={doc.data} alt={doc.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
              <ZoomIn className="w-6 h-6 text-white drop-shadow" />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-slate-400">
            <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center">
              <FileText className="w-5 h-5 text-red-400" />
            </div>
            <span className="text-[10px] font-bold text-red-400 uppercase">PDF</span>
          </div>
        )}
        {onRemove && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
          >
            <X className="w-3 h-3 text-white" />
          </button>
        )}
      </div>
      <div className="px-2.5 py-1.5 border-t border-slate-100">
        <p className="text-[11px] font-medium text-slate-700 truncate" title={doc.name}>
          {doc.name}
        </p>
      </div>
      <div className="flex border-t border-slate-100 divide-x divide-x-reverse divide-slate-100">
        <button
          type="button"
          onClick={() => (isImage ? onViewImage(imageIndex) : openPdf(doc))}
          className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[11px] text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors font-medium"
        >
          <ZoomIn className="w-3 h-3" /> عرض
        </button>
        <button
          type="button"
          onClick={() => printSingleDocument(doc)}
          className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[11px] text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors font-medium"
        >
          <Printer className="w-3 h-3" /> طباعة
        </button>
      </div>
    </div>
  );
}

// ─── RenterDocumentsView (read-only grid) ───────────────────────────────────────

interface RenterDocumentsViewProps {
  documents: RenterDocument[];
  renterName: string;
  /** Optional: show remove button (for edit mode) */
  onRemove?: (index: number) => void;
  /** Optional: show "print all" button */
  showPrintAll?: boolean;
  /** Optional: custom header action (e.g. Upload button) */
  headerAction?: React.ReactNode;
}

export default function RenterDocumentsView({
  documents,
  renterName,
  onRemove,
  showPrintAll = false,
  headerAction,
}: RenterDocumentsViewProps) {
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
      <div className="flex items-center justify-between mb-4">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">المستندات</span>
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
              onClick={() => printAllDocuments(documents, renterName)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors border border-slate-200"
            >
              <PrinterCheck className="w-3.5 h-3.5" /> طباعة الكل
            </button>
          )}
        </div>
      </div>

      {documents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-6 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 bg-slate-50">
          <FileText className="w-7 h-7 mb-1.5 opacity-30" />
          <p className="text-xs font-medium">لا توجد مستندات مرفقة</p>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2.5">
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
