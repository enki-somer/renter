'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, Download, Edit, FileText, User, Home, Calendar, DollarSign, Building, MapPin, Phone, Mail, Hash } from 'lucide-react';
import { leaseApi } from '../../lib/api';
import { Button } from '../ui/button';
import { Card } from '../ui/card';

interface ContractViewerProps {
  leaseId: string;
  onClose: () => void;
  onEdit?: () => void;
}

export default function ContractViewer({ leaseId, onClose, onEdit }: ContractViewerProps) {
  const [isPrinting, setIsPrinting] = useState(false);

  // Fetch contract data
  const { data: contractData, isLoading, error } = useQuery({
    queryKey: ['contract', leaseId],
    queryFn: () => leaseApi.getContractData(leaseId),
    enabled: !!leaseId,
  });

  const handlePrintContract = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-6xl max-h-[95vh] overflow-y-auto">
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">جاري تحميل بيانات العقد...</p>
          </div>
        </Card>
      </div>
    );
  }

  if (error || !contractData) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-6xl max-h-[95vh] overflow-y-auto">
          <div className="p-8 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <X className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">خطأ في تحميل العقد</h3>
            <p className="text-gray-600 mb-4">لم يتم العثور على بيانات العقد أو حدث خطأ في التحميل</p>
            <Button onClick={onClose} variant="outline">
              إغلاق
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-6xl max-h-[95vh] overflow-y-auto bg-white contract-template">
        {/* Contract Header */}
        <div className="bg-white text-black p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-black">
                  الملكية / AL-MALAKYA
                </h1>
                <p className="text-sm text-gray-700">
                  للأستشارات والخدمات القانونية / Legal Consulting and Services Co
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="border-gray-300 text-gray-700 hover:bg-gray-50 no-print"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Company Logo - Centered */}
          <div className="text-center mb-6">
            <div className="inline-block">
              <svg 
                width="60" 
                height="60" 
                viewBox="0 0 327.88 504.6" 
                className="mx-auto"
              >
                <path 
                  fill="#5a121e" 
                  d="M327.88,161.62c-7.41-8.68-14.81-17.36-22.21-26.04-6.47,5.79-12.94,11.57-19.41,17.36-8.7-10.8-19.96-23.13-34.21-35.49-15.07-13.07-29.66-22.87-42.13-30.13-13.96,15.92-27.91,31.83-41.87,47.75-13.36-15.49-26.73-30.98-40.09-46.47-14.43,7.24-31.88,17.68-49.78,32.68-12.34,10.33-22.36,20.72-30.39,30.13-9.02-7.36-18.04-14.73-27.06-22.09-6.17,9.45-12.34,18.9-18.51,28.34,8.08,7.07,16.17,14.13,24.25,21.19C16.49,195.73-2.64,233.64.3,282.64c2.28,37.96,16.86,67.02,23.49,79.92,7.6,14.77,15.64,26.31,21.96,34.46,7.54-8.83,17.45-21.87,26.55-39.06,9.58-18.08,28.07-54.1,24.58-101.49-2.65-35.9-16.79-63.12-26.87-78.76,6.67-7.82,15.02-16.52,25.27-25.28,10.04-8.58,19.74-15.36,28.34-20.68,9.36,11.57,18.73,23.15,28.09,34.72-11.29,18.4-28.98,52.88-33.39,99.51-1.58,16.71-4.85,56.18,13.47,101.68,10.74,26.66,25.07,45.94,35.49,57.96,9.33-13.2,21.24-32.47,31.15-57.45,8.08-20.36,24.02-61.87,18.64-115.89-3.55-35.67-15.17-64.46-26.04-84.79,8.51-11.49,17.02-22.98,25.53-34.47,8.76,6.4,18.63,14.62,28.59,25.03,7.29,7.61,13.36,15.07,18.39,21.95-8.59,13-29.53,48.46-28.09,97.47,1.89,64.43,41.07,105.51,50.3,114.7,11.12-14.59,40.07-56.6,41.11-116.93.74-42.98-13.02-75.79-21.45-92.43,7.49-7.06,14.98-14.13,22.47-21.19ZM63.11,270c-.38,29.14-11.1,50.44-16.59,59.88-5.06-11.39-12.81-32.88-12.26-60.77.54-27.13,8.69-47.83,14.04-58.98,5.21,9.59,15.19,31,14.81,59.87ZM167.28,359.49c-6.65-14.95-16.58-42.46-16.34-78.12.23-34.3,9.76-60.8,16.34-75.58,6.6,15.35,16.11,42.9,15.83,78.38-.26,33.86-9.32,60.2-15.83,75.32ZM282.69,324.51c-4.87-8.81-14.05-28.23-14.05-54.51s9.18-45.7,14.05-54.51c4.39,11.62,9.95,30.59,9.95,54.51s-5.56,42.89-9.95,54.51Z"
                />
                <path 
                  fill="#5a121e" 
                  d="M167.67,0c-17.32,17.58-34.64,35.15-51.96,52.73,17.32,17.57,34.64,35.15,51.96,52.72,17.53-17.62,35.06-35.23,52.59-52.85-17.53-17.53-35.06-35.06-52.59-52.6ZM146.6,52.73c7.13-7.02,14.26-14.05,21.38-21.07,6.92,7.02,13.83,14.05,20.75,21.07-6.92,7.1-13.83,14.21-20.75,21.32-7.12-7.11-14.25-14.22-21.38-21.32Z"
                />
                <path fill="#5a121e" d="M36.73,444.09v21.96h254.3v-21.96H36.73Z"/>
                <path fill="#5a121e" d="M36.73,482.64v21.96h254.3v-21.96H36.73Z"/>
              </svg>
            </div>
          </div>
          
          {/* Contract Title */}
          <div className="text-center border-t-2 border-b-2 border-black py-2">
            <h2 className="text-lg font-bold">عقد إيجار / Lease Contract</h2>
            <p className="text-sm mt-1">رقم العقد / Contract Number: {contractData.contract_number}</p>
            <p className="text-xs text-gray-600 mt-1">تاريخ الإصدار / Generated Date: {new Date(contractData.generated_date).toLocaleDateString('en-GB')}</p>
          </div>
        </div>

        {/* Contract Content */}
        <div className="p-8 space-y-8">
          {/* Contract Date */}
          <div className="text-center border-b border-gray-200 pb-6">
            <p className="text-lg text-gray-700">
              تم إبرام هذا العقد في يوم {new Date(contractData.dates.contract_date).toLocaleDateString('en-GB')}
            </p>
            <p className="text-gray-600 mt-1">
              This contract was signed on {new Date(contractData.dates.contract_date).toLocaleDateString('en-GB')}
            </p>
          </div>

          {/* Parties Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Renter Information */}
            <div className="mb-6">
              <h3 className="text-lg font-bold mb-3 border-b border-gray-300 pb-1">
                بيانات المستأجر / Renter Information
              </h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <User className="w-5 h-5 text-gray-600 ml-3" />
                  <div>
                    <p className="font-semibold text-gray-900">{contractData.renter.name}</p>
                    <p className="text-sm text-gray-600">الاسم / Name</p>
                  </div>
                </div>
                {contractData.renter.phone && (
                  <div className="flex items-center">
                    <Phone className="w-5 h-5 text-gray-600 ml-3" />
                    <div>
                      <p className="font-semibold text-gray-900">{contractData.renter.phone}</p>
                      <p className="text-sm text-gray-600">الهاتف / Phone</p>
                    </div>
                  </div>
                )}
                {contractData.renter.email && (
                  <div className="flex items-center">
                    <Mail className="w-5 h-5 text-gray-600 ml-3" />
                    <div>
                      <p className="font-semibold text-gray-900">{contractData.renter.email}</p>
                      <p className="text-sm text-gray-600">البريد الإلكتروني / Email</p>
                    </div>
                  </div>
                )}
                {contractData.renter.national_id && (
                  <div className="flex items-center">
                    <Hash className="w-5 h-5 text-gray-600 ml-3" />
                    <div>
                      <p className="font-semibold text-gray-900">{contractData.renter.national_id}</p>
                      <p className="text-sm text-gray-600">رقم الهوية / National ID</p>
                    </div>
                  </div>
                )}
                {contractData.renter.address && (
                  <div className="flex items-start">
                    <MapPin className="w-5 h-5 text-gray-600 ml-3 mt-1" />
                    <div>
                      <p className="font-semibold text-gray-900">{contractData.renter.address}</p>
                      <p className="text-sm text-gray-600">العنوان / Address</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Unit Information */}
            <div className="mb-6">
              <h3 className="text-lg font-bold mb-3 border-b border-gray-300 pb-1">
                بيانات العقار / Property Information
              </h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <Building className="w-5 h-5 text-gray-600 ml-3" />
                  <div>
                    <p className="font-semibold text-gray-900">{contractData.unit.building_name_ar}</p>
                    <p className="text-sm text-gray-600">المبنى / Building</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Home className="w-5 h-5 text-gray-600 ml-3" />
                  <div>
                    <p className="font-semibold text-gray-900">وحدة {contractData.unit.unit_number}</p>
                    <p className="text-sm text-gray-600">رقم الوحدة / Unit Number</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="w-5 h-5 bg-gray-600 rounded ml-3"></div>
                  <div>
                    <p className="font-semibold text-gray-900">{contractData.unit.unit_type_ar}</p>
                    <p className="text-sm text-gray-600">نوع الوحدة / Unit Type</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="w-5 h-5 bg-gray-600 rounded ml-3"></div>
                  <div>
                    <p className="font-semibold text-gray-900">الطابق {contractData.unit.floor_number}</p>
                    <p className="text-sm text-gray-600">الطابق / Floor</p>
                  </div>
                </div>
                {contractData.unit.area_sqm && (
                  <div className="flex items-center">
                    <div className="w-5 h-5 bg-gray-600 rounded ml-3"></div>
                    <div>
                      <p className="font-semibold text-gray-900">{contractData.unit.area_sqm} متر مربع</p>
                      <p className="text-sm text-gray-600">المساحة / Area</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Financial Terms */}
          <div className="mb-6">
            <h3 className="text-lg font-bold mb-3 border-b border-gray-300 pb-1">
              التفاصيل المالية / Financial Details
            </h3>
            {contractData.financial.payment_type === 'promotional' ? (
              <div className="space-y-4">
                {/* Payment Type Badge */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                  <p className="text-sm font-semibold text-yellow-800">
                    عقد ترويجي / Promotional Lease
                  </p>
                  <p className="text-xs text-yellow-700 mt-1">
                    مبلغ مخفض للفترة الأولى ثم العودة للمبلغ الأصلي / Discounted rate for initial period then regular rate
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Promotional Rent Amount */}
                  <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-4 border-2 border-yellow-300">
                    <p className="text-sm text-gray-700 mb-1">مبلغ الإيجار الترويجي / Promotional Rent</p>
                    <p className="text-2xl font-bold text-yellow-800">
                      {contractData.financial.promotional_rent_amount?.toLocaleString() || 'N/A'} دينار
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      للأشهر {contractData.financial.promotional_period_months || 'N/A'} الأولى / For first {contractData.financial.promotional_period_months || 'N/A'} months
                    </p>
                  </div>
                  
                  {/* Regular Rent Amount */}
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border-2 border-blue-300">
                    <p className="text-sm text-gray-700 mb-1">مبلغ الإيجار العادي / Regular Rent</p>
                    <p className="text-2xl font-bold text-blue-800">
                      {contractData.financial.regular_rent_amount?.toLocaleString() || contractData.financial.rent_amount.toLocaleString()} دينار
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      بعد الفترة الترويجية / After promotional period
                    </p>
                  </div>
                  
                  {/* Promotional Period */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-600 mb-1">الفترة الترويجية / Promotional Period</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {contractData.financial.promotional_period_months || 'N/A'} شهر
                    </p>
                    <p className="text-xs text-gray-500 mt-1">الأشهر الأولى من العقد / First months of lease</p>
                  </div>
                  
                  {/* Payment Day */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-600 mb-1">يوم الدفع / Payment Day</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {contractData.financial.payment_day} من كل شهر
                    </p>
                  </div>
                  
                  {/* Rent Type */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-600 mb-1">نوع الإيجار / Rent Type</p>
                    <p className="text-lg font-semibold text-gray-900">{contractData.financial.rent_type_ar}</p>
                  </div>
                  
                  {/* Security Deposit */}
                  {contractData.financial.security_deposit && (
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <p className="text-sm text-gray-600 mb-1">مبلغ التأمين / Security Deposit</p>
                      <p className="text-xl font-bold text-blue-800">{contractData.financial.security_deposit.toLocaleString()} دينار</p>
                    </div>
                  )}
                </div>
                
                {/* Payment Schedule Summary */}
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 mt-4">
                  <p className="text-sm font-semibold text-gray-900 mb-2">جدول الدفع / Payment Schedule</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">الأشهر {contractData.financial.promotional_period_months || 'N/A'} الأولى / First {contractData.financial.promotional_period_months || 'N/A'} months:</span>
                      <span className="font-semibold text-yellow-700">
                        {contractData.financial.promotional_rent_amount?.toLocaleString() || 'N/A'} دينار
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-t border-gray-300 pt-2">
                      <span className="text-gray-700">بعد الفترة الترويجية / After promotional period:</span>
                      <span className="font-semibold text-blue-700">
                        {contractData.financial.regular_rent_amount?.toLocaleString() || contractData.financial.rent_amount.toLocaleString()} دينار
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg p-4 border border-blue-100">
                  <p className="text-sm text-gray-600 mb-1">مبلغ الإيجار الشهري / Monthly Rent</p>
                  <p className="text-2xl font-bold text-blue-800">{contractData.financial.rent_amount.toLocaleString()} دينار</p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-blue-100">
                  <p className="text-sm text-gray-600 mb-1">نوع الإيجار / Rent Type</p>
                  <p className="text-lg font-semibold text-gray-900">{contractData.financial.rent_type_ar}</p>
                </div>
                {contractData.financial.security_deposit && (
                  <div className="bg-white rounded-lg p-4 border border-blue-100">
                    <p className="text-sm text-gray-600 mb-1">مبلغ التأمين / Security Deposit</p>
                    <p className="text-xl font-bold text-blue-800">{contractData.financial.security_deposit.toLocaleString()} دينار</p>
                  </div>
                )}
                <div className="bg-white rounded-lg p-4 border border-blue-100">
                  <p className="text-sm text-gray-600 mb-1">يوم الدفع / Payment Day</p>
                  <p className="text-lg font-semibold text-gray-900">{contractData.financial.payment_day} من كل شهر</p>
                </div>
              </div>
            )}
          </div>

          {/* Contract Dates */}
          <div className="mb-6">
            <h3 className="text-lg font-bold mb-3 border-b border-gray-300 pb-1">
              فترة العقد / Contract Period
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">تاريخ بداية العقد / Contract Start Date</p>
                <p className="text-lg font-semibold text-gray-900">{new Date(contractData.dates.lease_start_date).toLocaleDateString('en-GB')}</p>
              </div>
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">تاريخ نهاية العقد / Contract End Date</p>
                <p className="text-lg font-semibold text-gray-900">
                  {contractData.dates.lease_end_date ? new Date(contractData.dates.lease_end_date).toLocaleDateString('en-GB') : 'غير محدد / Not specified'}
                </p>
              </div>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="mb-6">
            <h3 className="text-lg font-bold mb-3 border-b border-gray-300 pb-1">
              الشروط والأحكام / Terms and Conditions
            </h3>
            <div className="prose prose-sm max-w-none">
              <pre className="whitespace-pre-wrap text-gray-700 font-medium leading-relaxed text-right">
                {contractData.terms}
              </pre>
            </div>
          </div>

          {/* Notes */}
          {(contractData.notes || contractData.notes_ar) && (
            <div className="mb-6">
              <h3 className="text-lg font-bold mb-3 border-b border-gray-300 pb-1">
                ملاحظات / Notes
              </h3>
              {contractData.notes && (
                <div className="mb-4 bg-white rounded-lg p-4 border border-yellow-100">
                  <p className="text-sm text-gray-600 mb-2">ملاحظات / Notes</p>
                  <p className="text-gray-700">{contractData.notes}</p>
                </div>
              )}
              {contractData.notes_ar && (
                <div className="bg-white rounded-lg p-4 border border-yellow-100">
                  <p className="text-sm text-gray-600 mb-2">ملاحظات بالعربية / Notes in Arabic</p>
                  <p className="text-gray-700">{contractData.notes_ar}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Contract Footer with Signatures */}
        <div className="bg-gray-50 border-t border-gray-200 p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Renter Signature */}
            <div className="text-center">
              <div className="border-b border-gray-300 pb-2 mb-4">
                <p className="text-gray-600 text-sm">توقيع المستأجر / Renter Signature</p>
              </div>
              <div className="h-20 border border-gray-300 rounded bg-white flex items-center justify-center">
                <p className="text-gray-400 text-sm">توقيع المستأجر</p>
              </div>
              <p className="text-gray-700 font-semibold mt-2">{contractData.renter.name}</p>
              <p className="text-gray-500 text-sm">المستأجر / Renter</p>
            </div>

            {/* Company Signature */}
            <div className="text-center">
              <div className="border-b border-gray-300 pb-2 mb-4">
                <p className="text-gray-600 text-sm">توقيع الشركة / Company Signature</p>
              </div>
              <div className="h-20 border border-gray-300 rounded bg-white flex items-center justify-center">
                <p className="text-gray-400 text-sm">توقيع الشركة</p>
              </div>
              <p className="text-gray-700 font-semibold mt-2">الملكية / AL-MALAKYA</p>
              <p className="text-gray-500 text-sm">المؤجر / Lessor</p>
            </div>
          </div>

          {/* Contract Footer */}
          <div className="text-center border-t border-gray-300 pt-6">
            <p className="text-gray-600 text-sm">
              تم إنشاء هذا العقد إلكترونياً في {new Date(contractData.generated_date).toLocaleDateString('en-GB')}
            </p>
            <p className="text-gray-500 text-xs mt-1">
              This contract was electronically generated on {new Date(contractData.generated_date).toLocaleDateString('en-GB')}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white border-t border-gray-200 p-6 no-print">
          <div className="flex justify-end space-x-4 space-x-reverse">
            <Button
              variant="outline"
              onClick={onClose}
              className="px-8"
            >
              إغلاق
            </Button>
            {onEdit && (
              <Button
                onClick={onEdit}
                className="px-8"
              >
                <Edit className="w-4 h-4 ml-2" />
                تعديل العقد
              </Button>
            )}
            <Button
              onClick={handlePrintContract}
              disabled={isPrinting}
              className="px-8 bg-blue-600 hover:bg-blue-700"
            >
              <Download className="w-4 h-4 ml-2" />
              {isPrinting ? 'جاري الطباعة...' : 'طباعة / Print'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .contract-template, .contract-template * {
            visibility: visible;
          }
          .contract-template {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 20px !important;
            box-shadow: none !important;
            background: white !important;
            overflow: visible !important;
            max-height: none !important;
          }
          .no-print {
            display: none !important;
          }
          /* Hide modal overlay and action buttons during print */
          .fixed.inset-0 {
            position: static !important;
            background: transparent !important;
            backdrop-filter: none !important;
          }
          
          /* Ensure the grid layout works exactly like screen */
          .contract-template .grid.grid-cols-1.lg\\:grid-cols-2 {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 32px !important;
          }
          
          /* Maintain exact viewer layout - no changes to spacing or sizing */
          .contract-template .p-8 {
            padding: 32px !important;
          }
          .contract-template .mb-6 {
            margin-bottom: 24px !important;
          }
          .contract-template .mb-8 {
            margin-bottom: 32px !important;
          }
          .contract-template .space-y-8 > * + * {
            margin-top: 32px !important;
          }
          
          /* Keep original text sizing to match viewer exactly */
          .contract-template h1 {
            font-size: 24px !important;
          }
          .contract-template h2 {
            font-size: 18px !important;
          }
          .contract-template h3 {
            font-size: 16px !important;
          }
          .contract-template p {
            font-size: 14px !important;
          }
          .contract-template .text-sm {
            font-size: 14px !important;
          }
          .contract-template .text-xs {
            font-size: 12px !important;
          }
          
          /* Financial details grid layout */
          .contract-template .grid.grid-cols-1.md\\:grid-cols-2 {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 24px !important;
          }
          
          /* Contract dates grid layout */
          .contract-template .grid.grid-cols-1.md\\:grid-cols-2 {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 24px !important;
          }
          
          /* Maintain Arabic text direction */
          .contract-template [dir="rtl"] {
            direction: rtl !important;
            text-align: right !important;
          }
          
          /* Ensure signature lines are visible */
          .contract-template .border-b {
            border-bottom: 1px solid #000 !important;
          }
          
          /* Keep original logo size */
          .contract-template svg {
            width: 60px !important;
            height: 60px !important;
          }
          
          /* Keep original signature box height */
          .contract-template .h-20 {
            height: 80px !important;
          }
          
          /* Keep original financial card styling */
          .contract-template .text-2xl {
            font-size: 24px !important;
          }
          .contract-template .text-xl {
            font-size: 20px !important;
          }
          .contract-template .text-lg {
            font-size: 18px !important;
          }
          
          /* Signature section grid */
          .contract-template .grid.grid-cols-1.md\\:grid-cols-2 {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 32px !important;
          }
        }
      `}</style>
    </div>
  );
}
