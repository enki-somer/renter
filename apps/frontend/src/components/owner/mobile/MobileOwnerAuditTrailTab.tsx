'use client';

import { useState, useEffect } from 'react';
import { DollarSign, CheckCircle, XCircle, Building2, User, Home, Filter, Receipt } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/utils/formatters';
import { useQuery } from '@tanstack/react-query';
import { ownerApi, advanceReceiptApi } from '@/lib/api';
import { OwnerAdvanceReceipt } from '@/types';
import LoanCreationReceipt from '@/components/advances/LoanCreationReceipt';
import DeductionReceipt from '@/components/advances/DeductionReceipt';
import { useAuth } from '@/hooks/useAuth';

interface AuditTrailItem {
  id: string;
  type: 'collection' | 'admin_collection' | 'expense_approved' | 'expense_rejected' | 'advance_loan' | 'advance_debt' | 'advance_settled';
  amount: number;
  description?: string;
  description_ar?: string;
  collector_name?: string;
  building_name?: string;
  building_name_ar?: string;
  unit_number?: string;
  renter_name?: string;
  created_at: string;
  metadata?: any;
  // Advance-specific fields
  transaction_type?: 'loan' | 'debt';
  remaining_balance?: number;
  settled_amount?: number;
  settlement_type?: 'auto' | 'manual';
}

interface MobileOwnerAuditTrailTabProps {
  month: number;
  year: number;
  selectedBuildingId?: string | null;
}

type FilterType = 'all' | 'collection' | 'admin_collection' | 'expense_approved' | 'expense_rejected' | 'advances';

function formatDateTime(date: string): string {
  return new Date(date).toLocaleString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getTypeIcon(type: AuditTrailItem['type']) {
  switch (type) {
    case 'collection':
      return <DollarSign className="h-5 w-5 text-green-400" />;
    case 'admin_collection':
      return <DollarSign className="h-5 w-5 text-blue-400" />;
    case 'expense_approved':
      return <CheckCircle className="h-5 w-5 text-red-400" />;
    case 'expense_rejected':
      return <XCircle className="h-5 w-5 text-gray-400" />;
    case 'advance_loan':
      return <DollarSign className="h-5 w-5 text-purple-400" />;
    case 'advance_debt':
      return <DollarSign className="h-5 w-5 text-orange-400" />;
    case 'advance_settled':
      return <CheckCircle className="h-5 w-5 text-cyan-400" />;
  }
}

function getTypeLabel(type: AuditTrailItem['type']): string {
  switch (type) {
    case 'collection':
      return 'مجموعة من المحصل';
    case 'admin_collection':
      return 'مجموعة من الإدارة';
    case 'expense_approved':
      return 'مصروف معتمد';
    case 'expense_rejected':
      return 'مصروف مرفوض';
    case 'advance_loan':
      return 'سلفة مسجلة';
    case 'advance_debt':
      return 'دين مسجل';
    case 'advance_settled':
      return 'تسوية سلفة';
  }
}

function getTypeColor(type: AuditTrailItem['type']): string {
  switch (type) {
    case 'collection':
      return 'bg-green-500/20 border-green-500/30';
    case 'admin_collection':
      return 'bg-blue-500/20 border-blue-500/30';
    case 'expense_approved':
      return 'bg-red-500/20 border-red-500/30';
    case 'expense_rejected':
      return 'bg-gray-500/20 border-gray-500/30';
    case 'advance_loan':
      return 'bg-purple-500/20 border-purple-500/30';
    case 'advance_debt':
      return 'bg-orange-500/20 border-orange-500/30';
    case 'advance_settled':
      return 'bg-cyan-500/20 border-cyan-500/30';
  }
}

export default function MobileOwnerAuditTrailTab({ month, year, selectedBuildingId }: MobileOwnerAuditTrailTabProps) {
  const [filter, setFilter] = useState<FilterType>('all');
  const [newItems, setNewItems] = useState<Set<string>>(new Set());
  const [selectedReceipt, setSelectedReceipt] = useState<OwnerAdvanceReceipt | null>(null);
  const { user } = useAuth();

  const { data: auditTrail = [], isLoading } = useQuery<AuditTrailItem[]>({
    queryKey: ['owner-audit-trail', month, year, selectedBuildingId],
    queryFn: () => ownerApi.getAuditTrail(month, year, selectedBuildingId || undefined),
    enabled: !!selectedBuildingId,
  });

  // Mark new items for animation
  useEffect(() => {
    if (auditTrail.length > 0) {
      const latestIds = new Set(auditTrail.slice(0, 3).map(item => item.id));
      setNewItems(latestIds);
      // Remove animation class after animation completes
      setTimeout(() => setNewItems(new Set()), 1000);
    }
  }, [auditTrail]);

  if (!selectedBuildingId) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <p className="text-lg text-gray-400 mb-2 font-medium">اختر مبنى لعرض سجل النشاط</p>
      </div>
    );
  }

  const filteredItems = filter === 'all' 
    ? auditTrail 
    : filter === 'advances'
    ? auditTrail.filter(item => item.type === 'advance_loan' || item.type === 'advance_debt' || item.type === 'advance_settled')
    : auditTrail.filter(item => item.type === filter);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="bg-gray-800/60 border-gray-700/50 animate-pulse">
            <CardContent className="p-4">
              <div className="h-24"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (auditTrail.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <DollarSign className="w-20 h-20 text-gray-600 mb-4" />
        <p className="text-lg text-gray-400 mb-2 font-medium">لا توجد سجلات في هذا الشهر</p>
        <p className="text-sm text-gray-500 text-center">
          سيتم عرض الأنشطة هنا عند حدوثها
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      {/* Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
          className={`whitespace-nowrap touch-target ${
            filter === 'all'
              ? 'bg-primary text-white'
              : 'bg-gray-800 text-gray-300 border-gray-600'
          }`}
        >
          الكل
        </Button>
        <Button
          variant={filter === 'collection' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('collection')}
          className={`whitespace-nowrap touch-target ${
            filter === 'collection'
              ? 'bg-green-500 text-white'
              : 'bg-gray-800 text-gray-300 border-gray-600'
          }`}
        >
          المجموعات
        </Button>
        <Button
          variant={filter === 'admin_collection' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('admin_collection')}
          className={`whitespace-nowrap touch-target ${
            filter === 'admin_collection'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-800 text-gray-300 border-gray-600'
          }`}
        >
          الإدارة
        </Button>
        <Button
          variant={filter === 'expense_approved' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('expense_approved')}
          className={`whitespace-nowrap touch-target ${
            filter === 'expense_approved'
              ? 'bg-red-500 text-white'
              : 'bg-gray-800 text-gray-300 border-gray-600'
          }`}
        >
          المصروفات
        </Button>
        <Button
          variant={filter === 'advances' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('advances')}
          className={`whitespace-nowrap touch-target ${
            filter === 'advances'
              ? 'bg-purple-500 text-white'
              : 'bg-gray-800 text-gray-300 border-gray-600'
          }`}
        >
          السلف والديون
        </Button>
      </div>

      {/* Activity List */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12">
          <Filter className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">لا توجد سجلات تطابق الفلتر المحدد</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item, index) => {
            const isNew = newItems.has(item.id);
            return (
              <Card
                key={item.id}
                className={`bg-gray-800/60 border-2 ${getTypeColor(item.type)} transition-all ${
                  isNew ? 'animate-pulse' : ''
                }`}
                style={{
                  animationDelay: isNew ? '0ms' : undefined,
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className="p-2 bg-gray-700/50 rounded-lg flex-shrink-0">
                      {getTypeIcon(item.type)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-white mb-1">{getTypeLabel(item.type)}</p>
                          <p className="text-xs text-gray-400">{formatDateTime(item.created_at)}</p>
                        </div>
                        <div className="text-left ml-2">
                          <p className={`text-lg font-bold ${
                            item.type.includes('expense') ? 'text-red-400' : 'text-green-400'
                          }`}>
                            {item.type.includes('expense') ? '-' : '+'} {formatCurrency(item.amount)} د.ع
                          </p>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="space-y-1.5 mt-3">
                        {item.building_name_ar && (
                          <div className="flex items-center gap-2 text-sm">
                            <Building2 className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                            <span className="text-gray-300 truncate">{item.building_name_ar}</span>
                          </div>
                        )}
                        {item.unit_number && (
                          <div className="flex items-center gap-2 text-sm">
                            <Home className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                            <span className="text-gray-300">الوحدة {item.unit_number}</span>
                          </div>
                        )}
                        {item.renter_name && (
                          <div className="flex items-center gap-2 text-sm">
                            <User className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                            <span className="text-gray-300">المستأجر: {item.renter_name}</span>
                          </div>
                        )}
                        {item.collector_name && (
                          <div className="flex items-center gap-2 text-sm">
                            <User className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                            <span className="text-gray-300">المحصل: {item.collector_name}</span>
                          </div>
                        )}
                        {/* Advance-specific details */}
                        {(item.type === 'advance_loan' || item.type === 'advance_debt') && item.metadata?.remaining_balance !== undefined && (
                          <div className="mt-2 p-2 bg-gray-700/30 rounded">
                            <p className="text-xs text-gray-400">المبلغ المتبقي: {formatCurrency(item.metadata.remaining_balance)} د.ع</p>
                          </div>
                        )}
                        {item.type === 'advance_settled' && item.metadata?.settled_amount !== undefined && (
                          <div className="mt-2 p-2 bg-gray-700/30 rounded">
                            <p className="text-xs text-gray-400">
                              مبلغ التسوية: {formatCurrency(item.metadata.settled_amount)} د.ع
                              {item.metadata?.settlement_type && (
                                <span className="mr-2">
                                  ({item.metadata.settlement_type === 'auto' ? 'خصم تلقائي' : 'تسوية يدوية'})
                                </span>
                              )}
                            </p>
                          </div>
                        )}
                        
                        {/* Receipt button for advance items */}
                        {(item.type === 'advance_loan' || item.type === 'advance_settled') && (
                          <div className="mt-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                try {
                                  let receipt: OwnerAdvanceReceipt | null = null;
                                  if (item.type === 'advance_loan' && item.metadata?.advance_id) {
                                    const receipts = await advanceReceiptApi.getByAdvance(item.metadata.advance_id);
                                    receipt = receipts.find(r => r.receipt_type === 'loan_creation') || null;
                                  } else if (item.type === 'advance_settled' && item.metadata?.advance_id && item.metadata?.settlement_id) {
                                    const receipts = await advanceReceiptApi.getByAdvance(item.metadata.advance_id);
                                    receipt = receipts.find(r => r.settlement_id === item.metadata.settlement_id) || null;
                                  }
                                  if (receipt) {
                                    setSelectedReceipt(receipt);
                                  }
                                } catch (error) {
                                  console.error('Error fetching receipt:', error);
                                }
                              }}
                              className="w-full bg-gray-700/50 text-gray-300 border-gray-600 hover:bg-gray-700"
                            >
                              <Receipt className="h-4 w-4 ml-2" />
                              {item.type === 'advance_loan' ? 'عرض إيصال السلفة' : 'عرض إيصال الخصم'}
                            </Button>
                          </div>
                        )}
                        {item.description_ar && (
                          <p className="mt-2 text-sm text-gray-400">{item.description_ar}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Receipt Modals */}
      {selectedReceipt && selectedReceipt.receipt_type === 'loan_creation' && (
        <LoanCreationReceipt
          receipt={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
      {selectedReceipt && selectedReceipt.receipt_type === 'deduction' && (
        <DeductionReceipt
          receipt={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </div>
  );
}

