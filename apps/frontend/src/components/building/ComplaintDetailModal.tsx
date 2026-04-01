'use client';

import { useState } from 'react';
import {
  X, Send, CheckCircle, CheckCircle2, RotateCcw,
  ImageIcon, ChevronDown,
} from 'lucide-react';

// ── types ──────────────────────────────────────────────────────────────────

export interface ComplaintDetail {
  id: string;
  description_ar: string | null;
  image_url: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  created_at: string;
  updated_at: string;
  response_ar?: string | null;
  reopened_count?: number;
  tenant_approved_at?: string | null;
  tenant_name?: string;
  building_name?: string;
  unit_number?: string;
  unit_display_name?: string;
  image_urls?: string[];
  follow_ups?: {
    notes_ar: string | null;
    admin_notes_ar: string | null;
    previous_response_ar?: string | null;
    created_at: string;
    image_urls?: string[];
  }[];
}

const STATUS_HEADER: Record<ComplaintDetail['status'], { label: string; bg: string; text: string }> = {
  pending:     { label: 'قيد المراجعة', bg: 'bg-amber-100', text: 'text-amber-800' },
  in_progress: { label: 'قيد المراجعة', bg: 'bg-amber-100', text: 'text-amber-800' },
  resolved:    { label: 'بانتظار موافقة المستأجر', bg: 'bg-sky-100', text: 'text-sky-800' },
  closed:      { label: 'مغلقة', bg: 'bg-emerald-100', text: 'text-emerald-800' },
};

interface ComplaintDetailModalProps {
  complaint: ComplaintDetail;
  /** From list numbering, e.g. شكوى - 003 */
  uiTitle?: string;
  onClose: () => void;
  onResolve?: (id: string, responseAr?: string) => Promise<void>;
  onViewImage?: (url: string) => void;
}

// ── helpers ──────────────────────────────────────────────────────────────────

const getComplaintImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads/complaints')) return url.replace('/uploads/complaints', '/api/uploads/complaints');
  return url;
};

const fmtDateWithTime = (d: string | undefined | null) => {
  if (!d) return '—';
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return '—';
  return `${dt.getDate().toString().padStart(2, '0')}/${(dt.getMonth() + 1).toString().padStart(2, '0')}/${dt.getFullYear()}، ${dt.getHours().toString().padStart(2, '0')}:${dt.getMinutes().toString().padStart(2, '0')}`;
};

// ── image groups ────────────────────────────────────────────────────────────

interface ImageGroup {
  label: string;
  urls: string[];
}

function getImageGroups(c: ComplaintDetail): ImageGroup[] {
  const groups: ImageGroup[] = [];
  const originalUrls = (c.image_urls && c.image_urls.length > 0)
    ? c.image_urls
    : (c.image_url ? [c.image_url] : []);
  if (originalUrls.length > 0) {
    groups.push({ label: 'الصور الأصلية', urls: originalUrls });
  }
  const followUps = c.follow_ups ?? [];
  for (let i = 0; i < followUps.length; i++) {
    const fu = followUps[i];
    const urls = fu.image_urls ?? [];
    if (urls.length > 0) {
      groups.push({ label: `إعادة فتح #${i + 1}`, urls });
    }
  }
  if (groups.length === 0 && c.image_url) {
    groups.push({ label: 'الصور الأصلية', urls: [c.image_url] });
  }
  return groups;
}

// ── timeline items ───────────────────────────────────────────────────────────

interface TimelineItem {
  label: string;
  date: string;
  icon: typeof Send;
  child: React.ReactNode | null;
  isCurrent: boolean;
}

function buildTimelineItems(c: ComplaintDetail): TimelineItem[] {
  const items: TimelineItem[] = [];
  const followUps = c.follow_ups ?? [];

  // تم الإرسال
  items.push({
    label: 'تم الإرسال',
    date: fmtDateWithTime(c.created_at),
    icon: Send,
    child: c.description_ar ? (
      <NoteCard title="وصف المستأجر" content={c.description_ar} isAdmin={false} />
    ) : null,
    isCurrent: false,
  });

  // Per follow-up: previous_response_ar (إجراء المحصل/تم الحل), then إعادة فتح #n
  for (let i = 0; i < followUps.length; i++) {
    const fu = followUps[i];
    if (fu.previous_response_ar && fu.previous_response_ar.trim()) {
      items.push({
        label: 'إجراء المحصل / تم الحل',
        date: fmtDateWithTime(fu.created_at),
        icon: CheckCircle,
        child: <NoteCard title="رد المحصل / الإدارة" content={fu.previous_response_ar} isAdmin />,
        isCurrent: false,
      });
    }
    const hasReopenContent = (fu.notes_ar && fu.notes_ar.trim()) || (fu.admin_notes_ar && fu.admin_notes_ar.trim()) || ((fu.image_urls ?? []).length > 0);
    items.push({
      label: `إعادة فتح #${i + 1}`,
      date: fmtDateWithTime(fu.created_at),
      icon: RotateCcw,
      child: hasReopenContent ? (
        <div className="space-y-2">
          {fu.notes_ar && fu.notes_ar.trim() && (
            <NoteCard title="ملاحظات المستأجر" content={fu.notes_ar} isAdmin={false} />
          )}
          {fu.admin_notes_ar && fu.admin_notes_ar.trim() && (
            <NoteCard title="إجراء المحصل/الإدارة" content={fu.admin_notes_ar} isAdmin />
          )}
        </div>
      ) : null,
      isCurrent: false,
    });
  }

  // Main response_ar
  if (c.response_ar && c.response_ar.trim()) {
    items.push({
      label: 'إجراء المحصل / تم الحل',
      date: fmtDateWithTime(c.updated_at),
      icon: CheckCircle,
      child: <NoteCard title="رد المحصل / الإدارة" content={c.response_ar} isAdmin />,
      isCurrent: c.status === 'resolved',
    });
  }

  // مغلقة
  if (c.status === 'closed' && c.tenant_approved_at) {
    items.push({
      label: 'مغلقة',
      date: fmtDateWithTime(c.tenant_approved_at),
      icon: CheckCircle2,
      child: (
        <p className="text-sm text-emerald-700 font-medium">أكد المستأجر أن الشكوى تم حلها بنجاح</p>
      ),
      isCurrent: true,
    });
  }

  // Mark last item as current if not already
  if (items.length > 0) {
    const last = items[items.length - 1];
    if (!last.isCurrent && (c.status === 'in_progress' || c.status === 'pending' || c.status === 'resolved')) {
      items[items.length - 1] = { ...last, isCurrent: true };
    }
  }

  return items;
}

// ── subcomponents ────────────────────────────────────────────────────────────

function NoteCard({ title, content, isAdmin }: { title: string; content: string; isAdmin: boolean }) {
  return (
    <div className={`p-3 rounded-lg border w-full min-w-0 ${
      isAdmin ? 'bg-[#6d1625]/8 border-[#6d1625]/20' : 'bg-gray-50 border-gray-200'
    }`}>
      <p className={`text-xs font-semibold mb-1 ${isAdmin ? 'text-[#6d1625]' : 'text-gray-600'}`}>{title}</p>
      <p className="text-xs text-gray-700 leading-relaxed">{content}</p>
    </div>
  );
}

// ── main component ──────────────────────────────────────────────────────────

export default function ComplaintDetailModal({
  complaint: c,
  uiTitle,
  onClose,
  onResolve,
  onViewImage,
}: ComplaintDetailModalProps) {
  const [timelineExpanded, setTimelineExpanded] = useState(false);
  const [selectedImageGroup, setSelectedImageGroup] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [resolveResponseAr, setResolveResponseAr] = useState('');
  const [resolving, setResolving] = useState(false);

  const imageGroups = getImageGroups(c);
  const currentUrls = imageGroups[selectedImageGroup]?.urls ?? [];
  const timelineItems = buildTimelineItems(c);
  const canResolve = (c.status === 'in_progress' || c.status === 'pending') && onResolve;
  const headerSt = STATUS_HEADER[c.status] ?? STATUS_HEADER.closed;
  const heading = uiTitle?.trim() || 'تفاصيل الشكوى';

  const resolveUrl = (url: string) => getComplaintImageUrl(url) ?? url;

  const handleResolve = async () => {
    if (!onResolve) return;
    setResolving(true);
    try {
      await onResolve(c.id, resolveResponseAr.trim() || undefined);
      onClose();
    } finally {
      setResolving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-[80] p-4"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="bg-white rounded-2xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.08)] w-full max-w-2xl max-h-[min(90vh,720px)] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* header — title hierarchy + status only */}
        <header className="flex items-start gap-3 px-5 py-4 border-b border-gray-100 shrink-0 bg-white">
          <div className="flex-1 min-w-0 space-y-2">
            <h2 className="text-lg font-bold text-gray-900 leading-tight tracking-tight">{heading}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex text-xs font-bold px-2.5 py-1 rounded-full ${headerSt.bg} ${headerSt.text}`}>
                {headerSt.label}
              </span>
              {(c.reopened_count ?? 0) > 0 && (
                <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                  أُعيد فتحها {c.reopened_count} مرة
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors shrink-0"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* body: one scroll for images + timeline + footer (no nested timeline scroll) */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-smooth px-5 pb-5 pt-4 gap-4 flex flex-col">
          {/* الصور — fixed footprint */}
          <section className="shrink-0 rounded-xl border border-gray-200 overflow-hidden bg-gray-50/80" aria-label="صور الشكوى">
            {imageGroups.length > 0 ? (
              <>
                {imageGroups.length > 1 && (
                  <div className="flex gap-1.5 p-2 border-b border-gray-100 overflow-x-auto bg-white">
                    {imageGroups.map((g, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => { setSelectedImageGroup(i); setCurrentImageIndex(0); }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                          i === selectedImageGroup
                            ? 'bg-[#6d1625] text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                )}
                <div
                  className="relative h-44 sm:h-48 bg-gray-100 cursor-pointer"
                  onClick={() => {
                    const url = resolveUrl(currentUrls[currentImageIndex]);
                    if (url && onViewImage) onViewImage(url);
                  }}
                >
                  {currentUrls.length > 0 ? (
                    <>
                      <img
                        src={resolveUrl(currentUrls[Math.min(currentImageIndex, currentUrls.length - 1)]) ?? ''}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                      {currentUrls.length > 1 && (
                        <div
                          className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5"
                          onClick={e => e.stopPropagation()}
                        >
                          {currentUrls.map((_, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setCurrentImageIndex(i)}
                              className={`w-2 h-2 rounded-full transition-colors ${
                                i === currentImageIndex ? 'bg-white shadow' : 'bg-white/50 hover:bg-white/80'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                      <ImageIcon className="w-10 h-10 mb-1 opacity-60" />
                      <span className="text-xs">لا توجد صورة</span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="h-36 flex flex-col items-center justify-center text-gray-400 border-t border-gray-100">
                <ImageIcon className="w-10 h-10 mb-1 opacity-60" />
                <span className="text-xs">لا توجد صورة</span>
              </div>
            )}
          </section>

          {/* سير الشكوى — full height when expanded; scroll is the modal body above */}
          <section
            className="shrink-0 flex flex-col rounded-xl border border-gray-200 bg-white overflow-hidden"
            aria-label="سير الشكوى"
          >
            <button
              type="button"
              onClick={() => setTimelineExpanded(!timelineExpanded)}
              className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-gray-50/80 transition-colors text-start shrink-0 ${
                timelineExpanded ? 'border-b border-gray-100' : ''
              }`}
              aria-expanded={timelineExpanded}
            >
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-sm font-bold text-gray-900">سير الشكوى</span>
                <span className="text-xs text-gray-500 leading-relaxed">
                  {timelineExpanded
                    ? 'مرّر النافذة لعرض السجل كاملاً'
                    : (timelineItems.length === 1 ? 'خطوة واحدة — اضغط للتوسيع' : `${timelineItems.length} خطوات — اضغط للتوسيع لعرض السجل`)}
                </span>
              </div>
              <ChevronDown className={`w-5 h-5 text-gray-400 shrink-0 transition-transform duration-200 ${timelineExpanded ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            {timelineExpanded && (
              <div className="px-4 pb-4 pt-2 border-t border-gray-100">
                <div className="space-y-0 pr-0.5">
                  {timelineItems.map((item, idx) => (
                    <div key={idx} className="flex gap-3">
                      <div className="flex flex-col items-center pt-0.5">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          item.isCurrent
                            ? 'bg-[#6d1625]/15 border-2 border-[#6d1625]/45'
                            : 'bg-gray-100 border border-gray-200'
                        }`}>
                          <item.icon className={`w-4 h-4 ${item.isCurrent ? 'text-[#6d1625]' : 'text-gray-500'}`} />
                        </div>
                        {idx < timelineItems.length - 1 && (
                          <div className="w-0.5 flex-1 min-h-[28px] bg-gray-200 rounded-full my-1" />
                        )}
                      </div>
                      <div className={`flex-1 pb-5 min-w-0 ${item.isCurrent ? 'ring-1 ring-[#6d1625]/18 rounded-lg p-3 -m-1 bg-[#6d1625]/[0.02]' : ''}`}>
                        <p className="text-[11px] font-semibold text-gray-400 mb-0.5 tabular-nums">
                          {idx + 1} / {timelineItems.length}
                        </p>
                        <p className={`text-sm font-semibold leading-snug ${item.isCurrent ? 'text-[#6d1625]' : 'text-gray-800'}`}>
                          {item.label}
                        </p>
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{item.date}</p>
                        {item.child && <div className="mt-2.5 space-y-2">{item.child}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* footer actions — always visible, compact */}
          <footer className="shrink-0 space-y-3 pt-3 border-t border-gray-100">
            {canResolve && (
              <div className="rounded-xl border border-gray-200 p-4 space-y-3 bg-gray-50/40">
                <p className="text-sm font-semibold text-[#6d1625]">معالجة الشكوى</p>
                <textarea
                  value={resolveResponseAr}
                  onChange={e => setResolveResponseAr(e.target.value)}
                  placeholder="رد / تعليق (اختياري)"
                  rows={2}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 resize-none bg-white focus:ring-2 focus:ring-[#6d1625]/20 focus:border-[#6d1625]/40 leading-relaxed"
                />
                <button
                  type="button"
                  onClick={handleResolve}
                  disabled={resolving}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                  {resolving ? 'جاري...' : 'تم معالجة المشكلة'}
                </button>
              </div>
            )}
            {c.status === 'resolved' && (
              <div className="rounded-xl border border-sky-200/80 bg-sky-50/90 p-3.5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-100 flex items-center justify-center shrink-0">
                  <Send className="w-4 h-4 text-sky-600" />
                </div>
                <p className="text-sm font-semibold text-sky-900 leading-relaxed">بانتظار موافقة المستأجر على الحل</p>
              </div>
            )}
            {c.status === 'closed' && (
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/90 p-3.5 flex items-start gap-3">
                <CheckCircle2 className="w-9 h-9 text-emerald-600 shrink-0" />
                <p className="text-sm font-semibold text-emerald-900 leading-relaxed">أغلق المستأجر الشكوى بنجاح</p>
              </div>
            )}
          </footer>
        </div>
      </div>
    </div>
  );
}
