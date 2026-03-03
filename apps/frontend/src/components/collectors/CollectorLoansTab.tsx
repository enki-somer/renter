'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { advanceApi } from '@/lib/api';
import { OwnerAdvance } from '@/types';
import { DollarSign, CheckCircle, Clock, Eye } from 'lucide-react';
import LoanApprovalModal from './LoanApprovalModal';
import {
  SectionCard,
  FilterChip,
  DataTable,
  DataTableHeader,
  DataTableRow,
  DataTableCell,
  StatusPill,
  EmptyState,
  AlertBanner,
  Skeleton,
} from './design-primitives';
import { typography } from './tokens';
import { cn } from '../../lib/utils';

interface CollectorLoansTabProps {
  collectorId: string;
}

type StatusFilter = 'all' | 'awaiting_approval' | 'pending' | 'partially_settled' | 'fully_settled' | 'rejected';

const STATUS_LABELS: Record<string, string> = {
  awaiting_approval: 'بانتظار الموافقة',
  pending: 'نشطة',
  partially_settled: 'مسددة جزئياً',
  fully_settled: 'مسددة بالكامل',
  rejected: 'مرفوضة',
};

const STATUS_TONE: Record<string, 'warning' | 'info' | 'success' | 'danger'> = {
  awaiting_approval: 'warning',
  pending: 'info',
  partially_settled: 'warning',
  fully_settled: 'success',
  rejected: 'danger',
};

const formatCurrency = (v: number | string | undefined) => {
  if (v === undefined || v === null) return '0';
  const n = typeof v === 'string' ? parseFloat(v) : v;
  return isNaN(n) ? '0' : n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

export default function CollectorLoansTab({ collectorId }: CollectorLoansTabProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedAdvance, setSelectedAdvance] = useState<OwnerAdvance | null>(null);

  const { data: advances = [], isLoading } = useQuery({
    queryKey: ['collector-loans', collectorId],
    queryFn: () => advanceApi.getCollectorAdvances(collectorId),
    enabled: !!collectorId,
  });

  const filtered = statusFilter === 'all' ? advances : advances.filter(a => a.status === statusFilter);
  const pendingCount = advances.filter(a => a.status === 'awaiting_approval').length;

  const getStatusBadge = (status: string) => {
    const tone = STATUS_TONE[status];
    const label = STATUS_LABELS[status];
    if (!tone || !label) return null;
    return (
      <StatusPill tone={tone} size="sm" pulse={status === 'awaiting_approval'}>
        {label}
      </StatusPill>
    );
  };

  const groupedByMonth = filtered.reduce((acc: Record<string, OwnerAdvance[]>, a) => {
    const date = new Date(a.created_at);
    const key = date.toLocaleDateString('ar-IQ', { year: 'numeric', month: 'long' });
    if (!acc[key]) acc[key] = [];
    acc[key].push(a);
    return acc;
  }, {});

  return (
    <div className="space-y-6" dir="rtl">
      {/* Pending approval banner */}
      {pendingCount > 0 && (
        <AlertBanner
          tone="warning"
          icon={<Clock className="w-5 h-5" />}
          title={`${pendingCount} سلفة بانتظار الموافقة`}
          action={
            <button
              onClick={() => setStatusFilter('awaiting_approval')}
              className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-800 text-sm font-semibold hover:bg-amber-200 transition-colors"
            >
              عرض الطلبات
            </button>
          }
        />
      )}

      <SectionCard
        title="سلف المحصل"
        description="عرض وإدارة سلف المحصل حسب الحالة"
        icon={<DollarSign className="w-5 h-5" />}
      >
        {/* Filter Chips */}
        <div className="flex flex-wrap gap-2 mb-6">
          <FilterChip
            active={statusFilter === 'all'}
            onClick={() => setStatusFilter('all')}
            count={advances.length}
          >
            الكل
          </FilterChip>
          {(['awaiting_approval', 'pending', 'partially_settled', 'fully_settled', 'rejected'] as StatusFilter[]).map(
            (s) => (
              <FilterChip
                key={s}
                active={statusFilter === s}
                onClick={() => setStatusFilter(s)}
                count={advances.filter((a) => a.status === s).length}
              >
                {STATUS_LABELS[s]}
              </FilterChip>
            )
          )}
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton variant="rounded" height={48} />
            <Skeleton variant="rounded" height={48} />
            <Skeleton variant="rounded" height={48} />
            <p className="text-sm text-slate-500 text-center py-4">جاري التحميل...</p>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<DollarSign className="w-10 h-10" />}
            title={statusFilter === 'all' ? 'لا توجد سلف لهذا المحصل' : 'لا توجد سلف بهذه الحالة'}
            description={
              statusFilter === 'all'
                ? 'لم يتم تسجيل أي سلفة لهذا المحصل بعد'
                : 'جرّب تغيير الفلتر لعرض المزيد'
            }
          />
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedByMonth).map(([month, items]) => (
              <div key={month}>
                <div className={cn(typography.labelLg, 'mb-3 pb-2 border-b border-slate-200')}>
                  {month}
                </div>
                <DataTable>
                  <DataTableHeader>
                    <tr>
                      <DataTableCell header>المالك</DataTableCell>
                      <DataTableCell header>المبنى</DataTableCell>
                      <DataTableCell header>المبلغ</DataTableCell>
                      <DataTableCell header>المتبقي</DataTableCell>
                      <DataTableCell header>الحالة</DataTableCell>
                      <DataTableCell header>التاريخ</DataTableCell>
                      <DataTableCell header className="w-24">إجراءات</DataTableCell>
                    </tr>
                  </DataTableHeader>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((a) => (
                      <DataTableRow key={a.id} highlighted={a.status === 'awaiting_approval'}>
                        <DataTableCell>
                          <span className="font-medium text-slate-900">{a.owner?.name || '-'}</span>
                        </DataTableCell>
                        <DataTableCell className="text-slate-600">{a.building?.name_ar || '-'}</DataTableCell>
                        <DataTableCell>
                          <span className="font-semibold text-slate-900 tabular-nums">
                            {formatCurrency(a.amount)} د.ع
                          </span>
                        </DataTableCell>
                        <DataTableCell>
                          {['awaiting_approval', 'rejected'].includes(a.status) ? (
                            <span className="text-slate-400">-</span>
                          ) : (
                            <span className="font-semibold text-amber-700 tabular-nums">
                              {formatCurrency(a.remaining_balance)} د.ع
                            </span>
                          )}
                        </DataTableCell>
                        <DataTableCell>{getStatusBadge(a.status)}</DataTableCell>
                        <DataTableCell className="text-slate-600">
                          {new Date(a.created_at).toLocaleDateString('ar-IQ')}
                        </DataTableCell>
                        <DataTableCell>
                          {a.status === 'awaiting_approval' ? (
                            <button
                              onClick={() => setSelectedAdvance(a)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-medium transition-colors border border-amber-200"
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              مراجعة
                            </button>
                          ) : (
                            <button
                              onClick={() => setSelectedAdvance(a)}
                              className="p-1.5 rounded-lg text-violet-600 hover:bg-violet-50 transition-colors"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          )}
                        </DataTableCell>
                      </DataTableRow>
                    ))}
                  </tbody>
                </DataTable>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {selectedAdvance && (
        <LoanApprovalModal
          advance={selectedAdvance}
          collectorId={collectorId}
          onClose={() => setSelectedAdvance(null)}
        />
      )}
    </div>
  );
}
