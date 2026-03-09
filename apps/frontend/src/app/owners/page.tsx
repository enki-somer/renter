'use client';

import { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Plus, Search, User, Phone, ChevronLeft } from 'lucide-react';
import { ownerApi, buildingApi } from '../../lib/api';
import { Owner } from '../../types';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import AdminLayout from '../../components/layout/AdminLayout';
import ProtectedRoute from '../../components/auth/ProtectedRoute';
import { FullPageLoading } from '../../components/ui/UnifiedLoadingSystem';
import OwnerFormModal from '../../components/owners/OwnerFormModal';

// Utility functions
const formatCurrency = (amount: number | undefined | null): string => {
  if (amount === undefined || amount === null) return '0.00';
  return Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

const formatNumber = (num: number | undefined | null): string => {
  if (num === undefined || num === null) return '0';
  return Number(num).toLocaleString('en-US', { maximumFractionDigits: 0 });
};

const formatPercentage = (owner: Owner): string => {
  if (!owner.owner_buildings?.length) return '0.00';
  const avg = owner.owner_buildings.reduce((sum, ob) => sum + Number(ob.share_percentage), 0) / owner.owner_buildings.length;
  return avg.toFixed(2);
};

export default function OwnersPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data: owners = [], isLoading, error } = useQuery({
    queryKey: ['owners'],
    queryFn: ownerApi.getAll,
  });

  const { data: buildings = [] } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
    staleTime: 5 * 60 * 1000,
  });

  const filteredOwners = useMemo(() => {
    return owners.filter((owner) => {
      const term = searchTerm.trim().toLowerCase();
      const matchesSearch = !term ||
        (owner.name?.toLowerCase() || '').includes(term) ||
        (owner.phone?.toLowerCase() || '').includes(term) ||
        (owner.username?.toLowerCase() || '').includes(term);
      if (!matchesSearch) return false;
      if (selectedBuildingId !== 'all') {
        const hasBuilding = owner.owner_buildings?.some((ob) => ob.building?.id === selectedBuildingId);
        if (!hasBuilding) return false;
      }
      return true;
    });
  }, [owners, searchTerm, selectedBuildingId]);

  // Summary stats
  const stats = useMemo(() => ({
    totalOwners: filteredOwners.length,
    totalArea: filteredOwners.reduce((sum, o) => sum + (Number(o.total_area_owned) || 0), 0),
    totalCollections: filteredOwners.reduce((sum, o) => sum + (Number(o.total_collections_share) || 0), 0),
    totalExpenses: filteredOwners.reduce((sum, o) => sum + (Number(o.total_expenses_share) || 0), 0),
    totalNet: filteredOwners.reduce((sum, o) => sum + (Number(o.net_amount) || 0), 0),
  }), [filteredOwners]);

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout>
          <FullPageLoading text="جاري تحميل لائحة المالكين..." />
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout>
          <div className="flex items-center justify-center min-h-[400px]">
            <Card className="p-8 text-center">
              <p className="text-destructive">حدث خطأ أثناء تحميل لائحة المالكين</p>
            </Card>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminLayout>
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">إدارة المالكين</h1>
              <p className="text-sm text-muted-foreground mt-1">
                {owners.length} مالك مسجل في النظام
              </p>
            </div>
            <Button onClick={() => setShowCreateModal(true)} className="hidden">
              <Plus className="w-4 h-4 ml-2" />
              إضافة مالك
            </Button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative max-w-sm">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="البحث بالاسم أو الهاتف..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">المبنى</span>
              <Select value={selectedBuildingId} onValueChange={setSelectedBuildingId}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="كل المباني" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل المباني</SelectItem>
                  {buildings.map((b) => (
                    <SelectItem key={b.id} value={b.id}>{b.name_ar || b.name || b.id}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Table */}
          <Card>
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="text-right border-l">المالك</TableHead>
                  <TableHead className="text-right border-l">الهاتف</TableHead>
                  <TableHead className="text-center border-l">المباني المملوكة</TableHead>
                  <TableHead className="text-center border-l">المساحة (م²) المملوكة</TableHead>
                  <TableHead className="text-center border-l">النسبة %</TableHead>
                  <TableHead className="text-center border-l">المجموعات</TableHead>
                  <TableHead className="text-center border-l">المصروفات</TableHead>
                  <TableHead className="text-center border-l">الصافي</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOwners.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-32 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <User className="w-10 h-10 text-muted-foreground/50" />
                        <p className="text-muted-foreground">
                          {searchTerm || selectedBuildingId !== 'all' ? 'لا توجد نتائج' : 'لا يوجد ملاك'}
                        </p>
                        {!searchTerm && selectedBuildingId === 'all' && (
                          <Button variant="outline" size="sm" onClick={() => setShowCreateModal(true)} className="hidden">
                            <Plus className="w-4 h-4 ml-1" />
                            إضافة مالك
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOwners.map((owner) => {
                    const netAmount = owner.net_amount || 0;
                    return (
                      <TableRow
                        key={owner.id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => router.push(`/owners/${owner.id}`)}
                      >
                        <TableCell className="border-l">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <User className="w-4 h-4 text-primary" />
                            </div>
                            <span className="font-medium">{owner.name || 'بدون اسم'}</span>
                          </div>
                        </TableCell>
                        <TableCell className="border-l">
                          {owner.phone ? (
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              <Phone className="w-3.5 h-3.5" />
                              <span dir="ltr">{owner.phone}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center border-l font-medium">
                          {formatNumber(owner.total_buildings_count)}
                        </TableCell>
                        <TableCell className="text-center border-l tabular-nums">
                          {formatCurrency(owner.total_area_owned)}
                        </TableCell>
                        <TableCell className="text-center border-l">
                          <span className="text-violet-600 font-medium tabular-nums">
                            {formatPercentage(owner)}%
                          </span>
                        </TableCell>
                        <TableCell className="text-center border-l">
                          <span className="text-emerald-600 font-medium tabular-nums">
                            {formatCurrency(owner.total_collections_share)}
                          </span>
                        </TableCell>
                        <TableCell className="text-center border-l">
                          <span className="text-red-600 font-medium tabular-nums">
                            {formatCurrency(owner.total_expenses_share)}
                          </span>
                        </TableCell>
                        <TableCell className="text-center border-l">
                          <span className={`font-semibold tabular-nums ${netAmount >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                            {formatCurrency(netAmount)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </Card>

          {/* Summary */}
          {filteredOwners.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <Card className="p-4">
                <p className="text-xs text-muted-foreground mb-1">إجمالي الملاك</p>
                <p className="text-xl font-bold">{stats.totalOwners}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-muted-foreground mb-1">إجمالي المساحة</p>
                <p className="text-xl font-bold">{formatCurrency(stats.totalArea)} <span className="text-sm font-normal">م²</span></p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-muted-foreground mb-1">إجمالي المجموعات</p>
                <p className="text-xl font-bold text-emerald-600">{formatCurrency(stats.totalCollections)}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-muted-foreground mb-1">إجمالي المصروفات</p>
                <p className="text-xl font-bold text-red-600">{formatCurrency(stats.totalExpenses)}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-muted-foreground mb-1">صافي الأرباح</p>
                <p className={`text-xl font-bold ${stats.totalNet >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                  {formatCurrency(stats.totalNet)}
                </p>
              </Card>
            </div>
          )}

          {/* Modal */}
          {showCreateModal && (
            <OwnerFormModal
              onClose={() => setShowCreateModal(false)}
              onSuccess={() => {
                queryClient.invalidateQueries({ queryKey: ['owners'] });
                setShowCreateModal(false);
              }}
            />
          )}
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}
