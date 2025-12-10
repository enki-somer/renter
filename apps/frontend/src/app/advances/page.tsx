'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Filter, Search, Eye, DollarSign, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { advanceApi, ownerApi } from '@/lib/api';
import { formatCurrency } from '@/utils/formatters';
import { OwnerAdvance } from '@/types';
import CreateAdvanceDialog from '@/components/admin/advances/CreateAdvanceDialog';
import AdvanceDetailsDialog from '@/components/admin/advances/AdvanceDetailsDialog';

export default function AdvancesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  // const [typeFilter, setTypeFilter] = useState<string>('all'); // Disabled - only loans supported
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedAdvance, setSelectedAdvance] = useState<OwnerAdvance | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);

  // Fetch all advances (only loans supported)
  const { data: advances = [], isLoading, refetch } = useQuery({
    queryKey: ['advances', statusFilter, selectedOwnerId],
    queryFn: () => advanceApi.getAll({
      status: statusFilter !== 'all' ? statusFilter : undefined,
      transaction_type: 'loan', // Only loans supported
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

  // Filter advances by search query
  const filteredAdvances = advances.filter(advance => {
    const searchLower = searchQuery.toLowerCase();
    return (
      advance.owner?.name?.toLowerCase().includes(searchLower) ||
      advance.building?.name_ar?.toLowerCase().includes(searchLower) ||
      advance.notes_ar?.toLowerCase().includes(searchLower)
    );
  });

  const handleViewDetails = (advance: OwnerAdvance) => {
    setSelectedAdvance(advance);
    setIsDetailsDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
      partially_settled: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      fully_settled: 'bg-green-500/20 text-green-300 border-green-500/30',
    };
    const labels = {
      pending: 'معلق',
      partially_settled: 'مسدد جزئياً',
      fully_settled: 'مسدد كلياً',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs border ${styles[status as keyof typeof styles] || styles.pending}`}>
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  const getTypeBadge = (type: string) => {
    // Only loans supported now
    return <span className="px-2 py-1 rounded-full text-xs border bg-red-500/20 text-red-300 border-red-500/30">سلفة</span>;
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">إدارة السلف</h1>
          <p className="text-gray-400 mt-1">تسجيل وإدارة السلف المعطاة للملاك</p>
        </div>
        <Button 
          onClick={() => setIsCreateDialogOpen(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          تسجيل معاملة جديدة
        </Button>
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

          {/* Debts card removed - only loans supported */}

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
                placeholder="بحث..."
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
              <option value="pending">معلق</option>
              <option value="partially_settled">مسدد جزئياً</option>
              <option value="fully_settled">مسدد كلياً</option>
            </select>

            {/* Type filter removed - only loans supported */}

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
                  <th className="pb-3 text-gray-400 font-medium">النوع</th>
                  <th className="pb-3 text-gray-400 font-medium">المبلغ</th>
                  <th className="pb-3 text-gray-400 font-medium">المتبقي</th>
                  <th className="pb-3 text-gray-400 font-medium">الحالة</th>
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
                    <tr key={advance.id} className="border-b border-gray-700/50 hover:bg-gray-700/30">
                      <td className="py-4 text-white">{advance.owner?.name || 'غير محدد'}</td>
                      <td className="py-4 text-gray-300">{advance.building?.name_ar || '-'}</td>
                      <td className="py-4">{getTypeBadge(advance.transaction_type)}</td>
                      <td className="py-4 text-white font-medium">{formatCurrency(advance.amount)} د.ع</td>
                      <td className="py-4 text-yellow-400 font-medium">{formatCurrency(advance.remaining_balance)} د.ع</td>
                      <td className="py-4">{getStatusBadge(advance.status)}</td>
                      <td className="py-4 text-gray-400">{new Date(advance.transaction_date).toLocaleDateString('ar-IQ')}</td>
                      <td className="py-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetails(advance)}
                          className="text-blue-400 hover:text-blue-300"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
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
        onSuccess={() => {
          refetch();
          setIsCreateDialogOpen(false);
        }}
      />

      {selectedAdvance && (
        <AdvanceDetailsDialog
          advance={selectedAdvance}
          open={isDetailsDialogOpen}
          onClose={() => {
            setIsDetailsDialogOpen(false);
            setSelectedAdvance(null);
          }}
          onUpdate={() => {
            refetch();
          }}
        />
      )}
    </div>
  );
}

