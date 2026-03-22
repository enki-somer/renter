'use client';

import { useState } from 'react';
import {
  X, Send, CheckCircle, CheckCircle2, RotateCcw,
  ImageIcon, User, Building2, DoorOpen, Calendar,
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

interface ComplaintDetailModalProps {
  complaint: ComplaintDetail;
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
    <div className={`p-2.5 rounded-lg border max-w-[280px] min-w-[120px] ${
      isAdmin ? 'bg-[#6d1625]/8 border-[#6d1625]/20' : 'bg-gray-50 border-gray-200'
    }`}>
      <p className={`text-xs font-semibold mb-1 ${isAdmin ? 'text-[#6d1625]' : 'text-gray-600'}`}>{title}</p>
      <p className="text-xs text-gray-700 leading-relaxed">{content}</p>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: typeof User; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="w-5 h-5 text-[#6d1625] shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-800">{value || '—'}</p>
      </div>
    </div>
  );
}

// ── main component ──────────────────────────────────────────────────────────

export default function ComplaintDetailModal({
  complaint: c,
  onClose,
  onResolve,
  onViewImage,
}: ComplaintDetailModalProps) {
  const [timelineExpanded, setTimelineExpanded] = useState(true);
  const [selectedImageGroup, setSelectedImageGroup] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [resolveResponseAr, setResolveResponseAr] = useState('');
  const [resolving, setResolving] = useState(false);

  const imageGroups = getImageGroups(c);
  const currentUrls = imageGroups[selectedImageGroup]?.urls ?? [];
  const timelineItems = buildTimelineItems(c);
  const canResolve = (c.status === 'in_progress' || c.status === 'pending') && onResolve;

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
        className="bg-white rounded-2xl border border-gray-200 shadow-[0_2px_12px_rgba(0,0,0,0.07)] w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h3 className="text-lg font-semibold text-gray-900">تفاصيل الشكوى</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* image carousel */}
          {imageGroups.length > 0 ? (
            <div className="rounded-xl border border-gray-200 overflow-hidden">
              {imageGroups.length > 1 && (
                <div className="flex gap-2 p-2 border-b border-gray-100 overflow-x-auto">
                  {imageGroups.map((g, i) => (
                    <button
                      key={i}
                      onClick={() => { setSelectedImageGroup(i); setCurrentImageIndex(0); }}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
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
                className="relative aspect-video bg-gray-50 cursor-pointer"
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
                            onClick={() => setCurrentImageIndex(i)}
                            className={`w-2 h-2 rounded-full transition-colors ${
                              i === currentImageIndex ? 'bg-[#6d1625]' : 'bg-gray-400/60 hover:bg-gray-500'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                    <ImageIcon className="w-12 h-12 mb-2" />
                    <span className="text-sm">لا توجد صورة</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 aspect-video bg-gray-50 flex flex-col items-center justify-center text-gray-400">
              <ImageIcon className="w-12 h-12 mb-2" />
              <span className="text-sm">لا توجد صورة</span>
            </div>
          )}

          {/* timeline */}
          <div className="rounded-xl border border-gray-200 overflow-hidden">
            <button
              onClick={() => setTimelineExpanded(!timelineExpanded)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50/50 transition-colors"
            >
              <span className="font-semibold text-gray-900">سير الشكوى</span>
              <span className="text-sm text-gray-500">
                {timelineItems.length === 1 ? 'خطوة واحدة' : `${timelineItems.length} خطوات`}
              </span>
              <span className={`transition-transform ${timelineExpanded ? 'rotate-180' : ''}`}>
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </span>
            </button>
            {timelineExpanded && (
              <div className="px-5 pb-5 pt-0">
                <div className="space-y-0">
                  {timelineItems.map((item, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          item.isCurrent
                            ? 'bg-[#6d1625]/15 border-2 border-[#6d1625]/50'
                            : 'bg-gray-100 border border-gray-200'
                        }`}>
                          <item.icon className={`w-4 h-4 ${item.isCurrent ? 'text-[#6d1625]' : 'text-gray-500'}`} />
                        </div>
                        {idx < timelineItems.length - 1 && (
                          <div className="w-0.5 flex-1 min-h-[24px] bg-gray-200 rounded-full my-1" />
                        )}
                      </div>
                      <div className={`flex-1 pb-5 ${item.isCurrent ? 'ring-1 ring-[#6d1625]/20 rounded-lg p-3 -m-1' : ''}`}>
                        <p className={`text-sm font-semibold ${item.isCurrent ? 'text-[#6d1625]' : 'text-gray-800'}`}>
                          {item.label}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">{item.date}</p>
                        {item.child && <div className="mt-2">{item.child}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* details card */}
          <div className="rounded-xl border border-gray-200 p-5 space-y-4">
            {(c.reopened_count ?? 0) > 0 && (
              <div className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-800 text-sm font-medium">
                أُعيد فتحها {c.reopened_count} مرة
              </div>
            )}
            <DetailRow icon={User} label="المستأجر" value={c.tenant_name ?? ''} />
            <DetailRow icon={Building2} label="المبنى" value={c.building_name ?? ''} />
            <DetailRow icon={DoorOpen} label="الوحدة" value={c.unit_display_name ?? c.unit_number ?? ''} />
            <DetailRow icon={Calendar} label="التاريخ" value={fmtDateWithTime(c.created_at)} />
          </div>

          {/* action */}
          {canResolve && (
            <div className="rounded-xl border border-gray-200 p-5 space-y-4">
              <p className="text-sm font-semibold text-[#6d1625]">المرحلة الحالية: قيد المراجعة</p>
              <textarea
                value={resolveResponseAr}
                onChange={e => setResolveResponseAr(e.target.value)}
                placeholder="رد / تعليق (اختياري)"
                rows={3}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 resize-none focus:ring-2 focus:ring-[#6d1625]/20 focus:border-[#6d1625]/40"
              />
              <button
                onClick={handleResolve}
                disabled={resolving}
                className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
              >
                <CheckCircle className="w-4 h-4" />
                {resolving ? 'جاري...' : 'تم معالجة المشكلة'}
              </button>
            </div>
          )}
          {c.status === 'resolved' && (
            <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center shrink-0">
                <Send className="w-5 h-5 text-sky-600" />
              </div>
              <p className="text-sm font-semibold text-sky-800">المرحلة الحالية: بانتظار موافقة المستأجر</p>
            </div>
          )}
          {c.status === 'closed' && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 shrink-0" />
              <p className="text-sm font-semibold text-emerald-800">المرحلة النهائية: أغلق المستأجر الشكوى بنجاح</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
