'use client';

import { useState, useEffect } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, Search, Eye, DollarSign, FileText, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { advanceApi, ownerApi } from '@/lib/api';
import { formatCurrency } from '@/utils/formatters';
import { OwnerAdvance } from '@/types';
import CreateAdvanceDialog from '@/components/admin/advances/CreateAdvanceDialog';
import AdvanceDetailsDialog from '@/components/admin/advances/AdvanceDetailsDialog';
import { toast } from 'sonner';

export default function AdvancesPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedAdvance, setSelectedAdvance] = useState<OwnerAdvance | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);

  // Approval modal state
  const [approvalTarget, setApprovalTarget] = useState<OwnerAdvance | null>(null);
  const [approvalAutoDeduct, setApprovalAutoDeduct] = useState(true);
  const [rejectTarget, setRejectTarget] = useState<OwnerAdvance | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Fetch all advances
  const { data: advances = [], isLoading, refetch } = useQuery({
    queryKey: ['advances', statusFilter, selectedOwnerId],
    queryFn: () => advanceApi.getAll({
      status: statusFilter !== 'all' ? statusFilter : undefined,
      transaction_type: 'loan',
      owner_id: selectedOwnerId || undefined,
    }),
  });

  // Fetch owners for filter dropdown
  const { data: owners = [] } = useQuery({
    queryKey: ['owners'],
    queryFn: () => ownerApi.getAll(),
  });

  // Fetch summary
  const { data: summary } = useQuery({
    queryKey: ['advances-summary'],
    queryFn: () => advanceApi.getSummary(),
  });

  // Socket listener for real-time approval notifications
  useEffect(() => {
    const handleApprovalRequested = () => {
      queryClient.invalidateQueries({ queryKey: ['advances'] });
      queryClient.invalidateQueries({ queryKey: ['advances-summary'] });
      toast.info('طلب سلفة جديد بانتظار الموافقة', {
        description: 'قام أحد المحصلين بتقديم طلب سلفة',
        action: {
          label: 'عرض',
          onClick: () => setStatusFilter('awaiting_approval'),
        },
      });
    };

    window.addEventListener('advance_approval_requested', handleApprovalRequested);
    return () => window.removeEventListener('advance_approval_requested', handleApprovalRequested);
  }, [queryClient]);

  const approveMutation = useMutation({
    mutationFn: ({ id, autoDeduct }: { id: string; autoDeduct: boolean }) =>
      advanceApi.approve(id, autoDeduct),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['advances'] });
      queryClient.invalidateQueries({ queryKey: ['advances-summary'] });
      toast.success('تمت الموافقة على طلب السلفة بنجاح');
      setApprovalTarget(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message_ar || 'فشل في الموافقة على الطلب');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      advanceApi.reject(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['advances'] });
      queryClient.invalidateQueries({ queryKey: ['advances-summary'] });
      toast.success('تم رفض طلب السلفة');
      setRejectTarget(null);
      setRejectReason('');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message_ar || 'فشل في رفض الطلب');
    },
  });

  const filteredAdvances = advances.filter(advance => {
    const searchLower = searchQuery.toLowerCase();
    return (
      advance.owner?.name?.toLowerCase().includes(searchLower) ||
      advance.building?.name_ar?.toLowerCase().includes(searchLower) ||
      advance.notes_ar?.toLowerCase().includes(searchLower) ||
      advance.requested_by_collector?.name?.toLowerCase().includes(searchLower)
    );
  });

  const pendingApprovalCount = advances.filter(a => a.status === 'awaiting_approval').length;

  const getStatusBadge = (status: string) => {
    const config: Record<string, { cls: string; label: string }> = {
      pending: { cls: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30', label: 'معلق' },
      partially_settled: { cls: 'bg-blue-500/20 text-blue-300 border-blue-500/30', label: 'مسدد جزئياً' },
      fully_settled: { cls: 'bg-green-500/20 text-green-300 border-green-500/30', label: 'مسدد كلياً' },
      awaiting_approval: { cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30', label: 'بانتظار الموافقة' },
      rejected: { cls: 'bg-red-500/20 text-red-300 border-red-500/30', label: 'مرفوض' },
    };
    const c = config[status] || config.pending;
    return (
      <span className={`px-2 py-1 rounded-full text-xs border ${c.cls}`}>
        {c.label}
      </span>
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">إدارة السلف</h1>
          <p className="text-gray-400 mt-1">تسجيل وإدارة السلف المعطاة للملاك</p>
        </div>
        <div className="flex items-center gap-3">
          {pendingApprovalCount > 0 && (
            <Button
              variant="outline"
              onClick={() => setStatusFilter('awaiting_approval')}
              className="border-amber-500/50 text-amber-300 hover:bg-amber-500/10 gap-2"
            >
              <Clock className="h-4 w-4" />
              {pendingApprovalCount} بانتظار الموافقة
            </Button>
          )}
          <Button
            onClick={() => setIsCreateDialogOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 ml-2" />
            تسجيل معاملة جديدة
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">إجمالي السلف المعلقة</p>
                  <p className="text-2xl font-bold text-red-400 mt-1">
                    {formatCurrency(summary.total_pending_loans)} د.ع
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-red-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">عدد المعاملات المعلقة</p>
                  <p className="text-2xl font-bold text-blue-400 mt-1">
                    {summary.pending_advances_count}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">إجمالي المعاملات</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {summary.pending_advances_count + summary.settled_advances_count}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="bg-gray-800/60 border-gray-700/50">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="بحث بالمالك أو المحصل..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10 bg-gray-700 border-gray-600 text-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-md bg-gray-700 border border-gray-600 text-white"
            >
              <option value="all">كل الحالات</option>
              <option value="awaiting_approval">بانتظار الموافقة</option>
              <option value="pending">معلق</option>
              <option value="partially_settled">مسدد جزئياً</option>
              <option value="fully_settled">مسدد كلياً</option>
              <option value="rejected">مرفوض</option>
            </select>

            <select
              value={selectedOwnerId}
              onChange={(e) => setSelectedOwnerId(e.target.value)}
              className="px-3 py-2 rounded-md bg-gray-700 border border-gray-600 text-white"
            >
              <option value="">كل الملاك</option>
              {owners.map((owner: any) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Advances Table */}
      <Card className="bg-gray-800/60 border-gray-700/50">
        <CardHeader>
          <CardTitle className="text-white">قائمة المعاملات ({filteredAdvances.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-700">
                <tr className="text-right">
                  <th className="pb-3 text-gray-400 font-medium">المالك</th>
                  <th className="pb-3 text-gray-400 font-medium">المبنى</th>
                  <th className="pb-3 text-gray-400 font-medium">المبلغ</th>
                  <th className="pb-3 text-gray-400 font-medium">المتبقي</th>
                  <th className="pb-3 text-gray-400 font-medium">الحالة</th>
                  <th className="pb-3 text-gray-400 font-medium">طُلب بواسطة</th>
                  <th className="pb-3 text-gray-400 font-medium">التاريخ</th>
                  <th className="pb-3 text-gray-400 font-medium">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-gray-400">جاري التحميل...</td>
                  </tr>
                ) : filteredAdvances.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-gray-400">لا توجد معاملات</td>
                  </tr>
                ) : (
                  filteredAdvances.map((advance) => (
                    <tr
                      key={advance.id}
                      className={`border-b border-gray-700/50 hover:bg-gray-700/30 ${advance.status === 'awaiting_approval' ? 'bg-amber-500/5' : ''}`}
                    >
                      <td className="py-4 text-white">{advance.owner?.name || 'غير محدد'}</td>
                      <td className="py-4 text-gray-300">{advance.building?.name_ar || '-'}</td>
                      <td className="py-4 text-white font-medium">{formatCurrency(advance.amount)} د.ع</td>
                      <td className="py-4 text-yellow-400 font-medium">
                        {advance.status === 'awaiting_approval' || advance.status === 'rejected'
                          ? '-'
                          : `${formatCurrency(advance.remaining_balance)} د.ع`}
                      </td>
                      <td className="py-4">{getStatusBadge(advance.status)}</td>
                      <td className="py-4 text-gray-400 text-sm">
                        {advance.requested_by_collector?.name
                          ? <span className="text-amber-300">{advance.requested_by_collector.name}</span>
                          : <span className="text-gray-500">أدمن</span>
                        }
                      </td>
                      <td className="py-4 text-gray-400">
                        {new Date(advance.transaction_date || advance.created_at).toLocaleDateString('ar-IQ')}
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-1">
                          {advance.status === 'awaiting_approval' && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => { setApprovalTarget(advance); setApprovalAutoDeduct(true); }}
                                className="text-green-400 hover:text-green-300 hover:bg-green-500/10 h-8 px-2"
                                title="موافقة"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => { setRejectTarget(advance); setRejectReason(''); }}
                                className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 px-2"
                                title="رفض"
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          {advance.status !== 'awaiting_approval' && advance.status !== 'rejected' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => { setSelectedAdvance(advance); setIsDetailsDialogOpen(true); }}
                              className="text-blue-400 hover:text-blue-300 h-8 px-2"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <CreateAdvanceDialog
        open={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
        onSuccess={() => { refetch(); setIsCreateDialogOpen(false); }}
      />

      {selectedAdvance && (
        <AdvanceDetailsDialog
          advance={selectedAdvance}
          open={isDetailsDialogOpen}
          onClose={() => { setIsDetailsDialogOpen(false); setSelectedAdvance(null); }}
          onUpdate={() => refetch()}
        />
      )}

      {/* Approve Modal */}
      {approvalTarget && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" dir="rtl">
          <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 max-w-md w-full mx-4 space-y-4">
            <h3 className="text-lg font-bold text-white">موافقة على طلب السلفة</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p>المالك: <span className="text-white font-medium">{approvalTarget.owner?.name}</span></p>
              <p>المبلغ: <span className="text-white font-medium">{formatCurrency(approvalTarget.amount)} د.ع</span></p>
              {approvalTarget.requested_by_collector && (
                <p>طُلب من قِبل: <span className="text-amber-300">{approvalTarget.requested_by_collector.name}</span></p>
              )}
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-700/50 rounded-lg">
              <input
                type="checkbox"
                id="auto-deduct"
                checked={approvalAutoDeduct}
                onChange={(e) => setApprovalAutoDeduct(e.target.checked)}
                className="w-4 h-4 accent-blue-500"
              />
              <label htmlFor="auto-deduct" className="text-sm text-gray-200 cursor-pointer">
                خصم تلقائي من الإيجار (auto_deduct)
              </label>
            </div>
            <div className="flex gap-3">
              <Button
                className="flex-1 bg-green-600 hover:bg-green-700"
                onClick={() => approveMutation.mutate({ id: approvalTarget.id, autoDeduct: approvalAutoDeduct })}
                disabled={approveMutation.isPending}
              >
                {approveMutation.isPending ? 'جاري الموافقة...' : 'موافقة'}
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-gray-600"
                onClick={() => setApprovalTarget(null)}
                disabled={approveMutation.isPending}
              >
                إلغاء
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" dir="rtl">
          <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 max-w-md w-full mx-4 space-y-4">
            <h3 className="text-lg font-bold text-white">رفض طلب السلفة</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p>المالك: <span className="text-white font-medium">{rejectTarget.owner?.name}</span></p>
              <p>المبلغ: <span className="text-white font-medium">{formatCurrency(rejectTarget.amount)} د.ع</span></p>
            </div>
            <textarea
              placeholder="سبب الرفض (اختياري)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-md text-sm resize-none"
            />
            <div className="flex gap-3">
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700"
                onClick={() => rejectMutation.mutate({ id: rejectTarget.id, reason: rejectReason || undefined })}
                disabled={rejectMutation.isPending}
              >
                {rejectMutation.isPending ? 'جاري الرفض...' : 'رفض'}
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-gray-600"
                onClick={() => { setRejectTarget(null); setRejectReason(''); }}
                disabled={rejectMutation.isPending}
              >
                إلغاء
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
