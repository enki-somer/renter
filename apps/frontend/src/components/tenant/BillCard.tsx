'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { CheckCircle, XCircle, Eye, Calendar, DollarSign, FileText } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import ImageViewer from '../ui/ImageViewer';

interface BillCardProps {
  bill: any;
  recipient: any;
  onAcknowledge: (billId: string, recipientId: string, response?: string, responseAr?: string) => void;
  onViewImage: (imageUrl: string) => void;
  isAcknowledging?: boolean;
}

export default function BillCard({
  bill,
  recipient,
  onAcknowledge,
  onViewImage,
  isAcknowledging = false,
}: BillCardProps) {
  const [showAcknowledgeForm, setShowAcknowledgeForm] = useState(false);
  const [response, setResponse] = useState('');
  const [responseAr, setResponseAr] = useState('');
  const [showImageViewer, setShowImageViewer] = useState(false);

  const isAcknowledged = recipient?.acknowledged === true;

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const getImageUrl = (url: string): string => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    if (url.startsWith('/uploads/bills')) {
      return url.replace('/uploads/bills', '/api/uploads/bills');
    }
    return url;
  };

  const handleAcknowledge = () => {
    if (!recipient) return;
    onAcknowledge(bill.id, recipient.id, response || undefined, responseAr || undefined);
    setShowAcknowledgeForm(false);
    setResponse('');
    setResponseAr('');
  };

  const imageUrl = getImageUrl(bill.bill_image_url);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border-2 overflow-hidden"
        style={{
          borderColor: isAcknowledged ? '#10b981' : '#f97316',
        }}
      >
        <CardContent className="p-4 md:p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  isAcknowledged ? 'bg-green-100' : 'bg-orange-100'
                }`}
              >
                {isAcknowledged ? (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                ) : (
                  <XCircle className="w-6 h-6 text-orange-600" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900">
                  {bill.bill_type === 'electric' ? 'فاتورة كهرباء' :
                   bill.bill_type === 'water' ? 'فاتورة مياه' :
                   'فاتورة خدمات'}
                </h3>
                <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                  <Calendar className="w-4 h-4" />
                  {formatDate(bill.created_at)}
                </p>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
              isAcknowledged
                ? 'bg-green-100 text-green-700'
                : 'bg-orange-100 text-orange-700'
            }`}>
              {isAcknowledged ? 'مؤكدة' : 'غير مؤكدة'}
            </div>
          </div>

          {/* Bill Image */}
          <div
            className="w-full h-48 rounded-xl overflow-hidden bg-gray-100 mb-4 cursor-pointer relative group"
            onClick={() => {
              setShowImageViewer(true);
              onViewImage(imageUrl);
            }}
          >
            <img
              src={imageUrl}
              alt="Bill"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
              <Eye className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Amount */}
          {bill.amount && (
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg mb-4">
              <div className="flex items-center gap-2 text-gray-700">
                <DollarSign className="w-5 h-5 text-blue-600" />
                <span className="font-medium">المبلغ</span>
              </div>
              <span className="text-xl font-bold text-blue-600">
                {formatCurrency(bill.amount)}
              </span>
            </div>
          )}

          {/* Note */}
          {bill.note_ar && (
            <div className="mb-4">
              <div className="flex items-center gap-2 text-gray-700 mb-2">
                <FileText className="w-4 h-4" />
                <span className="text-sm font-medium">ملاحظة</span>
              </div>
              <p className="text-gray-600 text-sm bg-gray-50 p-3 rounded-lg">
                {bill.note_ar}
              </p>
            </div>
          )}

          {/* Unit Info */}
          {recipient?.unit_number && (
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                <span className="font-medium">الوحدة:</span> {recipient.unit_number}
              </p>
              {recipient.building_name_ar && (
                <p className="text-sm text-gray-600 mt-1">
                  <span className="font-medium">المبنى:</span> {recipient.building_name_ar}
                </p>
              )}
            </div>
          )}

          {/* Acknowledge Form */}
          {showAcknowledgeForm && !isAcknowledged && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 p-4 bg-gray-50 rounded-lg space-y-3"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  رد (إنجليزي) - اختياري
                </label>
                <Textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  placeholder="Response (optional)"
                  rows={2}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  رد (عربي) - اختياري
                </label>
                <Textarea
                  value={responseAr}
                  onChange={(e) => setResponseAr(e.target.value)}
                  placeholder="رد (اختياري)"
                  rows={2}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAcknowledgeForm(false);
                    setResponse('');
                    setResponseAr('');
                  }}
                  className="flex-1"
                >
                  إلغاء
                </Button>
                <Button
                  onClick={handleAcknowledge}
                  disabled={isAcknowledging}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  {isAcknowledging ? 'جاري التأكيد...' : 'تأكيد'}
                </Button>
              </div>
            </motion.div>
          )}

          {/* Acknowledge Button or Status */}
          {!showAcknowledgeForm && (
            <div className="mt-4">
              {isAcknowledged ? (
                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2 text-green-700 mb-2">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-medium">تم التأكيد</span>
                  </div>
                  {recipient.tenant_response_ar && (
                    <p className="text-sm text-gray-600 mt-2">
                      {recipient.tenant_response_ar}
                    </p>
                  )}
                  {recipient.acknowledged_at && (
                    <p className="text-xs text-gray-500 mt-2">
                      في {formatDate(recipient.acknowledged_at)}
                    </p>
                  )}
                </div>
              ) : (
                <Button
                  onClick={() => setShowAcknowledgeForm(true)}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4 ml-2" />
                  تأكيد استلام الفاتورة
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </motion.div>

      {/* Image Viewer */}
      {showImageViewer && (
        <ImageViewer
          imageUrl={imageUrl}
          alt="Bill"
          onClose={() => setShowImageViewer(false)}
        />
      )}
    </>
  );
}


