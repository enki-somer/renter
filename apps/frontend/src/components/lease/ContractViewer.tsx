'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, Printer } from 'lucide-react';
import { leaseApi } from '../../lib/api';
import { Button } from '../ui/button';

interface ContractViewerProps {
  leaseId: string;
  onClose: () => void;
  onEdit?: () => void;
}

// Format number with commas
const formatNumber = (num: number | undefined | null): string => {
  if (num === undefined || num === null) return '0';
  return num.toLocaleString('en-US');
};

export default function ContractViewer({ leaseId, onClose, onEdit }: ContractViewerProps) {
  const [isPrinting, setIsPrinting] = useState(false);

  const { data: contractData, isLoading, error } = useQuery({
    queryKey: ['contract', leaseId],
    queryFn: () => leaseApi.getContractData(leaseId),
    enabled: !!leaseId,
  });

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 100);
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-8 text-center max-w-md">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-300 border-t-gray-800 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل العقد...</p>
        </div>
      </div>
    );
  }

  if (error || !contractData) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-8 text-center max-w-md">
          <p className="text-gray-800 font-semibold mb-2">خطأ في تحميل العقد</p>
          <p className="text-gray-600 mb-4">لم يتم العثور على بيانات العقد</p>
          <Button onClick={onClose} variant="outline">إغلاق</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      {/* Action Bar - Hidden on Print */}
      <div className="fixed top-4 left-4 right-4 flex justify-between items-center z-50 no-print">
        <Button 
          onClick={handlePrint} 
          disabled={isPrinting}
          className="bg-gray-800 hover:bg-gray-900 text-white"
        >
          <Printer className="w-4 h-4 ml-2" />
          طباعة العقد
        </Button>
        <Button variant="outline" onClick={onClose} className="bg-white">
          <X className="w-4 h-4 ml-2" />
          إغلاق
        </Button>
      </div>

      {/* Contract Document */}
      <div className="contract-document bg-white w-full max-w-[210mm] max-h-[90vh] overflow-y-auto shadow-2xl print:shadow-none print:max-h-none print:overflow-visible">
        
        {/* Contract Header */}
        <div className="border-b-2 border-gray-800 p-8 pb-6">
          {/* Logo and Company Name */}
          <div className="text-center mb-6">
            <svg 
              width="50" 
              height="50" 
              viewBox="0 0 327.88 504.6" 
              className="mx-auto mb-3"
            >
              <path 
                fill="#1a1a1a" 
                d="M327.88,161.62c-7.41-8.68-14.81-17.36-22.21-26.04-6.47,5.79-12.94,11.57-19.41,17.36-8.7-10.8-19.96-23.13-34.21-35.49-15.07-13.07-29.66-22.87-42.13-30.13-13.96,15.92-27.91,31.83-41.87,47.75-13.36-15.49-26.73-30.98-40.09-46.47-14.43,7.24-31.88,17.68-49.78,32.68-12.34,10.33-22.36,20.72-30.39,30.13-9.02-7.36-18.04-14.73-27.06-22.09-6.17,9.45-12.34,18.9-18.51,28.34,8.08,7.07,16.17,14.13,24.25,21.19C16.49,195.73-2.64,233.64.3,282.64c2.28,37.96,16.86,67.02,23.49,79.92,7.6,14.77,15.64,26.31,21.96,34.46,7.54-8.83,17.45-21.87,26.55-39.06,9.58-18.08,28.07-54.1,24.58-101.49-2.65-35.9-16.79-63.12-26.87-78.76,6.67-7.82,15.02-16.52,25.27-25.28,10.04-8.58,19.74-15.36,28.34-20.68,9.36,11.57,18.73,23.15,28.09,34.72-11.29,18.4-28.98,52.88-33.39,99.51-1.58,16.71-4.85,56.18,13.47,101.68,10.74,26.66,25.07,45.94,35.49,57.96,9.33-13.2,21.24-32.47,31.15-57.45,8.08-20.36,24.02-61.87,18.64-115.89-3.55-35.67-15.17-64.46-26.04-84.79,8.51-11.49,17.02-22.98,25.53-34.47,8.76,6.4,18.63,14.62,28.59,25.03,7.29,7.61,13.36,15.07,18.39,21.95-8.59,13-29.53,48.46-28.09,97.47,1.89,64.43,41.07,105.51,50.3,114.7,11.12-14.59,40.07-56.6,41.11-116.93.74-42.98-13.02-75.79-21.45-92.43,7.49-7.06,14.98-14.13,22.47-21.19ZM63.11,270c-.38,29.14-11.1,50.44-16.59,59.88-5.06-11.39-12.81-32.88-12.26-60.77.54-27.13,8.69-47.83,14.04-58.98,5.21,9.59,15.19,31,14.81,59.87ZM167.28,359.49c-6.65-14.95-16.58-42.46-16.34-78.12.23-34.3,9.76-60.8,16.34-75.58,6.6,15.35,16.11,42.9,15.83,78.38-.26,33.86-9.32,60.2-15.83,75.32ZM282.69,324.51c-4.87-8.81-14.05-28.23-14.05-54.51s9.18-45.7,14.05-54.51c4.39,11.62,9.95,30.59,9.95,54.51s-5.56,42.89-9.95,54.51Z"
              />
              <path 
                fill="#1a1a1a" 
                d="M167.67,0c-17.32,17.58-34.64,35.15-51.96,52.73,17.32,17.57,34.64,35.15,51.96,52.72,17.53-17.62,35.06-35.23,52.59-52.85-17.53-17.53-35.06-35.06-52.59-52.6ZM146.6,52.73c7.13-7.02,14.26-14.05,21.38-21.07,6.92,7.02,13.83,14.05,20.75,21.07-6.92,7.1-13.83,14.21-20.75,21.32-7.12-7.11-14.25-14.22-21.38-21.32Z"
              />
              <path fill="#1a1a1a" d="M36.73,444.09v21.96h254.3v-21.96H36.73Z"/>
              <path fill="#1a1a1a" d="M36.73,482.64v21.96h254.3v-21.96H36.73Z"/>
            </svg>
            <h1 className="text-xl font-bold text-gray-900 tracking-wide">الملكية</h1>
            <p className="text-xs text-gray-600 mt-1">AL-MALAKYA</p>
            <p className="text-xs text-gray-500">للاستشارات والخدمات القانونية</p>
          </div>

          {/* Contract Title */}
          <div className="text-center">
            <h2 className="text-lg font-bold text-gray-900 border-t border-b border-gray-300 py-2">
              عقد إيجار
            </h2>
            <div className="flex justify-center gap-8 mt-3 text-sm text-gray-600">
              <span>رقم العقد: <strong className="text-gray-900">{contractData.contract_number}</strong></span>
              <span>التاريخ: <strong className="text-gray-900">{new Date(contractData.dates.contract_date).toLocaleDateString('en-GB')}</strong></span>
            </div>
          </div>
        </div>

        {/* Contract Body */}
        <div className="p-8 space-y-6 text-sm leading-relaxed">
          
          {/* Parties Section */}
          <section>
            <h3 className="font-bold text-gray-900 border-b border-gray-200 pb-2 mb-4">أطراف العقد</h3>
            <div className="grid grid-cols-2 gap-8">
              {/* Renter */}
              <div>
                <p className="font-semibold text-gray-700 mb-2">الطرف الأول (المستأجر):</p>
                <table className="w-full text-sm">
                  <tbody>
                    <tr>
                      <td className="text-gray-500 py-1 w-24">الاسم:</td>
                      <td className="font-medium text-gray-900">{contractData.renter.name}</td>
                    </tr>
                    {contractData.renter.national_id && (
                      <tr>
                        <td className="text-gray-500 py-1">الهوية:</td>
                        <td className="font-medium text-gray-900">{contractData.renter.national_id}</td>
                      </tr>
                    )}
                    {contractData.renter.phone && (
                      <tr>
                        <td className="text-gray-500 py-1">الهاتف:</td>
                        <td className="font-medium text-gray-900" dir="ltr">{contractData.renter.phone}</td>
                      </tr>
                    )}
                    {contractData.renter.address && (
                      <tr>
                        <td className="text-gray-500 py-1">العنوان:</td>
                        <td className="font-medium text-gray-900">{contractData.renter.address}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Property */}
              <div>
                <p className="font-semibold text-gray-700 mb-2">الطرف الثاني (المؤجر):</p>
                <table className="w-full text-sm">
                  <tbody>
                    <tr>
                      <td className="text-gray-500 py-1 w-24">الشركة:</td>
                      <td className="font-medium text-gray-900">الملكية للاستشارات</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Property Details */}
          <section>
            <h3 className="font-bold text-gray-900 border-b border-gray-200 pb-2 mb-4">بيانات العقار المؤجر</h3>
            <table className="w-full text-sm">
              <tbody>
                <tr>
                  <td className="text-gray-500 py-1.5 w-32">المبنى:</td>
                  <td className="font-medium text-gray-900">{contractData.unit.building_name_ar}</td>
                  <td className="text-gray-500 py-1.5 w-32">رقم الوحدة:</td>
                  <td className="font-medium text-gray-900">{contractData.unit.unit_number}</td>
                </tr>
                <tr>
                  <td className="text-gray-500 py-1.5">نوع الوحدة:</td>
                  <td className="font-medium text-gray-900">{contractData.unit.unit_type_ar}</td>
                  <td className="text-gray-500 py-1.5">الطابق:</td>
                  <td className="font-medium text-gray-900">{contractData.unit.floor_number}</td>
                </tr>
                {contractData.unit.area_sqm && (
                  <tr>
                    <td className="text-gray-500 py-1.5">المساحة:</td>
                    <td className="font-medium text-gray-900" colSpan={3}>{formatNumber(contractData.unit.area_sqm)} م²</td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          {/* Contract Duration */}
          <section>
            <h3 className="font-bold text-gray-900 border-b border-gray-200 pb-2 mb-4">مدة العقد</h3>
            <table className="w-full text-sm">
              <tbody>
                <tr>
                  <td className="text-gray-500 py-1.5 w-32">تاريخ البدء:</td>
                  <td className="font-medium text-gray-900">{new Date(contractData.dates.lease_start_date).toLocaleDateString('en-GB')}</td>
                  <td className="text-gray-500 py-1.5 w-32">تاريخ الانتهاء:</td>
                  <td className="font-medium text-gray-900">
                    {contractData.dates.lease_end_date 
                      ? new Date(contractData.dates.lease_end_date).toLocaleDateString('en-GB') 
                      : 'غير محدد'}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* Financial Terms */}
          <section>
            <h3 className="font-bold text-gray-900 border-b border-gray-200 pb-2 mb-4">البنود المالية</h3>
            
            {contractData.financial.payment_type === 'promotional' ? (
              <div className="space-y-4">
                <div className="bg-gray-50 border border-gray-200 rounded p-4">
                  <p className="text-xs text-gray-500 mb-3">عقد ترويجي - سعر مخفض للفترة الأولى</p>
                  <table className="w-full text-sm">
                    <tbody>
                      <tr>
                        <td className="text-gray-500 py-1.5 w-40">الإيجار الترويجي:</td>
                        <td className="font-bold text-gray-900">{formatNumber(contractData.financial.promotional_rent_amount)} دينار</td>
                        <td className="text-gray-500 py-1.5 w-32">المدة:</td>
                        <td className="font-medium text-gray-900">{contractData.financial.promotional_period_months} شهر</td>
                      </tr>
                      <tr>
                        <td className="text-gray-500 py-1.5">الإيجار العادي:</td>
                        <td className="font-bold text-gray-900" colSpan={3}>
                          {formatNumber(contractData.financial.regular_rent_amount || contractData.financial.rent_amount)} دينار / {contractData.financial.rent_type_ar}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <table className="w-full text-sm">
                  <tbody>
                    <tr>
                      <td className="text-gray-500 py-1.5 w-40">يوم الدفع:</td>
                      <td className="font-medium text-gray-900">{contractData.financial.payment_day} من كل شهر</td>
                    </tr>
                    {contractData.financial.security_deposit && (
                      <tr>
                        <td className="text-gray-500 py-1.5">مبلغ التأمين:</td>
                        <td className="font-medium text-gray-900">{formatNumber(contractData.financial.security_deposit)} دينار</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <table className="w-full text-sm">
                <tbody>
                  <tr>
                    <td className="text-gray-500 py-1.5 w-40">مبلغ الإيجار:</td>
                    <td className="font-bold text-gray-900">{formatNumber(contractData.financial.rent_amount)} دينار</td>
                    <td className="text-gray-500 py-1.5 w-32">النوع:</td>
                    <td className="font-medium text-gray-900">{contractData.financial.rent_type_ar}</td>
                  </tr>
                  <tr>
                    <td className="text-gray-500 py-1.5">يوم الدفع:</td>
                    <td className="font-medium text-gray-900">{contractData.financial.payment_day} من كل شهر</td>
                    {contractData.financial.security_deposit && (
                      <>
                        <td className="text-gray-500 py-1.5">التأمين:</td>
                        <td className="font-medium text-gray-900">{formatNumber(contractData.financial.security_deposit)} دينار</td>
                      </>
                    )}
                  </tr>
                </tbody>
              </table>
            )}
          </section>

          {/* Terms and Conditions */}
          <section>
            <h3 className="font-bold text-gray-900 border-b border-gray-200 pb-2 mb-4">الشروط والأحكام</h3>
            <div className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed">
              {contractData.terms}
            </div>
          </section>

          {/* Notes */}
          {(contractData.notes || contractData.notes_ar) && (
            <section>
              <h3 className="font-bold text-gray-900 border-b border-gray-200 pb-2 mb-4">ملاحظات</h3>
              <p className="text-gray-700">{contractData.notes_ar || contractData.notes}</p>
            </section>
          )}
        </div>

        {/* Signatures Section */}
        <div className="border-t-2 border-gray-800 p-8 mt-8">
          <div className="grid grid-cols-2 gap-16">
            {/* Renter Signature */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-8">توقيع المستأجر</p>
              <div className="border-b border-gray-400 h-12 mb-2"></div>
              <p className="font-medium text-gray-900">{contractData.renter.name}</p>
            </div>

            {/* Company Signature */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-8">توقيع المؤجر</p>
              <div className="border-b border-gray-400 h-12 mb-2"></div>
              <p className="font-medium text-gray-900">الملكية</p>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-8 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              تم إصدار هذا العقد بتاريخ {new Date(contractData.generated_date).toLocaleDateString('en-GB')}
            </p>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          
          .contract-document,
          .contract-document * {
            visibility: visible;
          }
          
          .contract-document {
            position: fixed;
            left: 0;
            top: 0;
            width: 210mm !important;
            max-width: 210mm !important;
            max-height: none !important;
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            background: white !important;
          }
          
          .no-print {
            display: none !important;
          }
          
          .fixed.inset-0 {
            position: static !important;
            background: transparent !important;
            backdrop-filter: none !important;
            padding: 0 !important;
          }
          
          @page {
            size: A4;
            margin: 10mm;
          }
        }
      `}</style>
    </div>
  );
}
