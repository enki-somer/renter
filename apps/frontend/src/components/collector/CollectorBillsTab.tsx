'use client';

import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { utilityBillApi } from '../../lib/api';
import { Button } from '../ui/button';
import { Plus, Image as ImageIcon, /* Trash2, */ Edit2, Eye, CheckCircle, XCircle } from 'lucide-react';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';
import { toast } from 'sonner';
import BillUploadModal from './BillUploadModal';
import ImageViewer from '../ui/ImageViewer';
import { formatCurrency } from '../../utils/formatters';
import ConfirmationDialog from '../ui/confirmation-dialog';
import { EmptyState } from '../collectors/design-primitives';

interface CollectorBillsTabProps {
  collectorId: string;
  month?: number;
  year?: number;
}

export default function CollectorBillsTab({ collectorId }: CollectorBillsTabProps) {
  const queryClient = useQueryClient();
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editingBill, setEditingBill] = useState<any | null>(null);
  // Delete functionality - commented out for future use
  // const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; billId: string | null }>({
  //   isOpen: false,
  //   billId: null,
  // });

  const { data: bills = [], isLoading } = useQuery({
    queryKey: ['collector-bills', collectorId],
    queryFn: () => utilityBillApi.getCollectorBills(),
  });

  // Delete mutation - commented out for future use
  // const deleteMutation = useMutation({
  //   mutationFn: (billId: string) => utilityBillApi.deleteBill(billId),
  //   onSuccess: () => {
  //     queryClient.invalidateQueries({ queryKey: ['collector-bills', collectorId] });
  //     toast.success('تم حذف الفاتورة بنجاح');
  //     setDeleteDialog({ isOpen: false, billId: null });
  //   },
  //   onError: (error: any) => {
  //     toast.error(error.message || 'فشل في حذف الفاتورة');
  //   },
  // });

  // const handleDelete = (billId: string) => {
  //   setDeleteDialog({ isOpen: true, billId });
  // };

  // const confirmDelete = () => {
  //   if (deleteDialog.billId) {
  //     deleteMutation.mutate(deleteDialog.billId);
  //   }
  // };

  const getImageUrl = (url: string): string => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    if (url.startsWith('/uploads/bills')) {
      return url.replace('/uploads/bills', '/api/uploads/bills');
    }
    return url;
  };

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل الفواتير..." />;
  }

  return (
    <div className="space-y-4 p-4">
      {/* Header with Upload Button */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">فواتير الخدمات</h2>
        <Button
          onClick={() => {
            setEditingBill(null);
            setShowUploadModal(true);
          }}
          className="bg-primary hover:bg-primary/90 text-white"
        >
          <Plus className="w-4 h-4 ml-2" />
          رفع فاتورة جديدة
        </Button>
      </div>

      {/* Bills List */}
      {bills.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="w-10 h-10" />}
          title="لا توجد فواتير"
          description="ابدأ برفع فاتورة خدمات جديدة"
        />
      ) : (
        <div className="space-y-4">
          {bills.map((bill: any) => {
            const acknowledgedCount = bill.recipients?.filter((r: any) => r.acknowledged).length || 0;
            const totalRecipients = bill.recipients?.length || 0;
            const isFullyAcknowledged = acknowledgedCount === totalRecipients && totalRecipients > 0;

            return (
              <motion.div
                key={bill.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-800/60 rounded-2xl p-4 shadow-sm border border-gray-700/50"
              >
                <div className="flex items-start gap-4">
                  {/* Bill Image Thumbnail */}
                  <div
                    className="w-20 h-20 rounded-xl overflow-hidden bg-gray-700/50 cursor-pointer flex-shrink-0 border border-gray-600/50"
                    onClick={() => setSelectedImage(getImageUrl(bill.bill_image_url))}
                  >
                    <img
                      src={getImageUrl(bill.bill_image_url)}
                      alt="Bill"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Bill Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="font-semibold text-white">
                          {bill.bill_type === 'electric' ? 'فاتورة كهرباء' :
                           bill.bill_type === 'water' ? 'فاتورة مياه' :
                           'فاتورة خدمات'}
                        </h3>
                        {bill.amount && (
                          <p className="text-lg font-bold text-blue-400 mt-1">
                            {formatCurrency(bill.amount)}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {isFullyAcknowledged ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <XCircle className="w-5 h-5 text-orange-600" />
                        )}
                      </div>
                    </div>

                    {bill.note_ar && (
                      <p className="text-sm text-gray-300 mb-2 line-clamp-2">{bill.note_ar}</p>
                    )}

                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>{formatDate(bill.created_at)}</span>
                      <span>
                        {acknowledgedCount}/{totalRecipients} مستلم
                      </span>
                    </div>

                    {/* Recipients List */}
                    {bill.recipients && bill.recipients.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-xs font-medium text-gray-300 mb-2">المستلمون:</p>
                        <div className="flex flex-wrap gap-2">
                          {bill.recipients.map((recipient: any) => (
                            <div
                              key={recipient.id}
                              className={`px-2 py-1 rounded-lg text-xs ${
                                recipient.acknowledged
                                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                  : 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                              }`}
                            >
                              {recipient.unit_number || recipient.tenant_name}
                              {recipient.acknowledged && (
                                <CheckCircle className="w-3 h-3 inline-block mr-1" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedImage(getImageUrl(bill.bill_image_url))}
                        className="border-gray-600 text-gray-300 hover:bg-gray-700/50"
                      >
                        <Eye className="w-4 h-4 ml-1" />
                        عرض
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingBill(bill);
                          setShowUploadModal(true);
                        }}
                        className="border-gray-600 text-gray-300 hover:bg-gray-700/50"
                      >
                        <Edit2 className="w-4 h-4 ml-1" />
                        تعديل
                      </Button>
                      {/* Delete button - commented out for future use */}
                      {/* <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(bill.id)}
                        className="border-red-500/50 text-red-400 hover:bg-red-500/20"
                      >
                        <Trash2 className="w-4 h-4 ml-1" />
                        حذف
                      </Button> */}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Upload/Edit Modal */}
      {showUploadModal && (
        <BillUploadModal
          isOpen={showUploadModal}
          onClose={() => {
            setShowUploadModal(false);
            setEditingBill(null);
          }}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['collector-bills', collectorId] });
            setShowUploadModal(false);
            setEditingBill(null);
          }}
          editingBill={editingBill}
        />
      )}

      {/* Image Viewer */}
      {selectedImage && (
        <ImageViewer
          imageUrl={selectedImage}
          alt="Bill"
          onClose={() => setSelectedImage(null)}
        />
      )}

      {/* Delete Confirmation Dialog - commented out for future use */}
      {/* <ConfirmationDialog
        isOpen={deleteDialog.isOpen}
        onClose={() => setDeleteDialog({ isOpen: false, billId: null })}
        onConfirm={confirmDelete}
        title="حذف الفاتورة"
        description="هل أنت متأكد من حذف هذه الفاتورة؟ لا يمكن التراجع عن هذا الإجراء."
        confirmText="حذف"
        cancelText="إلغاء"
        variant="destructive"
      /> */}
    </div>
  );
}

