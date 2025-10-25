'use client';

import React from 'react';
import { Receipt } from '../../types';
import { formatCurrency, formatDateTime, formatPeriodDate } from '../../utils/formatters';

interface ReceiptTemplateProps {
  receipt: Receipt;
  copyType?: 'renter' | 'collector' | 'admin';
}

export function ReceiptTemplate({ receipt, copyType = 'renter' }: ReceiptTemplateProps) {
  const receiptData = receipt.receipt_data;
  
  // Extract data from receipt_data JSON
  const renterName = receiptData?.renter_name || receiptData?.renter_name_ar || 'غير محدد';
  const renterNameAr = receiptData?.renter_name_ar || receiptData?.renter_name || 'غير محدد';
  const renterPhone = receiptData?.renter_phone || '';
  const nationalId = receiptData?.national_id || '';
  
  const buildingName = receiptData?.building_name_ar || receiptData?.building_name || 'غير محدد';
  const buildingNameAr = receiptData?.building_name_ar || 'غير محدد';
  const unitNumber = receiptData?.unit_number || 'غير محدد';
  const floorNumber = receiptData?.floor_number || '';
  
  const periodStart = receiptData?.period_start || receiptData?.payment_period?.split(' - ')[0] || '';
  const periodEnd = receiptData?.period_end || receiptData?.payment_period?.split(' - ')[1] || '';
  
  const baseAmount = receiptData?.base_amount || receiptData?.total_amount || receiptData?.amount || 0;
  const carryoverAmount = receiptData?.carryover_amount || 0;
  const penaltyAmount = receiptData?.penalty_amount || 0;
  const totalAmount = receiptData?.total_amount || baseAmount + carryoverAmount + penaltyAmount;
  const paidAmount = receiptData?.applied_amount || receiptData?.amount_paid || receipt.amount;
  const remainingBalance = receiptData?.remaining_balance || totalAmount - paidAmount;
  
  const paymentMethod = receiptData?.payment_method_ar || receiptData?.payment_method || 'نقدي';
  const collectorName = receiptData?.collector || receipt.collector_name || 'غير محدد';
  const notes = receiptData?.notes || '';
  
  const issuedDate = receipt.issued_date;
  const receiptNumber = receipt.receipt_number;

  return (
    <div className="receipt-template bg-white text-black max-w-4xl mx-auto p-8 print:p-4 print:max-w-none">
      {/* Header */}
      <div className="text-center mb-8 print:mb-6">
        {/* Company Logo */}
        <div className="mb-4 print:mb-3">
          <div className="inline-block">
            <svg 
              width="60" 
              height="60" 
              viewBox="0 0 327.88 504.6" 
              className="mx-auto print:w-12 print:h-12"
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
        
        {/* Company Name */}
        <div className="mb-2">
          <h1 className="text-2xl font-bold text-black print:text-xl">
            الملكية / AL-MALAKYA
          </h1>
        </div>
        
        {/* Company Subtitle */}
        <div className="mb-4 print:mb-3">
          <p className="text-sm text-gray-700 print:text-xs">
            للأستشارات والخدمات القانونية / Legal Consulting and Services Co
          </p>
        </div>
        
        {/* Receipt Title */}
        <div className="border-t-2 border-b-2 border-black py-2 print:py-1">
          <h2 className="text-lg font-bold print:text-base">
            إيصال استلام دفعة / Payment Receipt
          </h2>
        </div>
      </div>

      {/* Receipt Info */}
      <div className="grid grid-cols-2 gap-4 mb-6 print:mb-4 print:grid-cols-2">
        <div>
          <p className="text-sm font-semibold print:text-xs">
            رقم الإيصال / Receipt No: <span className="font-normal">{receiptNumber}</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold print:text-xs">
            تاريخ الإصدار / Issue Date: <span className="font-normal">{formatDateTime(issuedDate)}</span>
          </p>
        </div>
      </div>

      {/* Renter Information */}
      <div className="mb-6 print:mb-4">
        <h3 className="text-lg font-bold mb-3 print:text-base print:mb-2 border-b border-gray-300 pb-1">
          بيانات المستأجر / Renter Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2">
          <div>
            <p className="text-sm print:text-xs">
              <span className="font-semibold">الاسم / Name:</span> {renterName}
            </p>
            {renterNameAr !== renterName && (
              <p className="text-sm print:text-xs text-gray-600">
                {renterNameAr}
              </p>
            )}
          </div>
          <div>
            <p className="text-sm print:text-xs">
              <span className="font-semibold">الهاتف / Phone:</span> {renterPhone || 'غير محدد'}
            </p>
            {nationalId && (
              <p className="text-sm print:text-xs">
                <span className="font-semibold">الهوية الوطنية / National ID:</span> {nationalId}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Property Information */}
      <div className="mb-6 print:mb-4">
        <h3 className="text-lg font-bold mb-3 print:text-base print:mb-2 border-b border-gray-300 pb-1">
          بيانات العقار / Property Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2">
          <div>
            <p className="text-sm print:text-xs">
              <span className="font-semibold">اسم المبنى / Building:</span> {buildingNameAr}
            </p>
            {buildingName !== buildingNameAr && buildingName !== 'غير محدد' && (
              <p className="text-sm print:text-xs text-gray-600">
                {buildingName}
              </p>
            )}
          </div>
          <div>
            <p className="text-sm print:text-xs">
              <span className="font-semibold">رقم الوحدة / Unit:</span> 
              {floorNumber ? ` ط${floorNumber} - و${unitNumber}` : ` و${unitNumber}`}
            </p>
          </div>
        </div>
      </div>

      {/* Payment Period */}
      <div className="mb-6 print:mb-4">
        <h3 className="text-lg font-bold mb-3 print:text-base print:mb-2 border-b border-gray-300 pb-1">
          فترة الدفع / Payment Period
        </h3>
        <div className="text-center">
          <p className="text-sm print:text-xs">
            <span className="font-semibold">من / From:</span> {formatPeriodDate(periodStart)} 
            <span className="mx-2">إلى / To:</span> {formatPeriodDate(periodEnd)}
          </p>
        </div>
      </div>

      {/* Financial Breakdown */}
      <div className="mb-6 print:mb-4">
        <h3 className="text-lg font-bold mb-3 print:text-base print:mb-2 border-b border-gray-300 pb-1">
          التفاصيل المالية / Financial Details
        </h3>
        <div className="space-y-2 print:space-y-1">
          <div className="flex justify-between items-center py-1 print:py-0">
            <span className="text-sm print:text-xs">المبلغ الأساسي / Base Amount:</span>
            <span className="text-sm font-semibold print:text-xs">{formatCurrency(baseAmount)} IQD</span>
          </div>
          
          {carryoverAmount > 0 && (
            <div className="flex justify-between items-center py-1 print:py-0">
              <span className="text-sm print:text-xs">المتأخرات / Carryover:</span>
              <span className="text-sm font-semibold print:text-xs">{formatCurrency(carryoverAmount)} IQD</span>
            </div>
          )}
          
          {penaltyAmount > 0 && (
            <div className="flex justify-between items-center py-1 print:py-0">
              <span className="text-sm print:text-xs">الغرامة / Penalty:</span>
              <span className="text-sm font-semibold print:text-xs">{formatCurrency(penaltyAmount)} IQD</span>
            </div>
          )}
          
          <div className="flex justify-between items-center py-2 border-t border-gray-300 print:py-1">
            <span className="text-sm font-bold print:text-xs">إجمالي المستحق / Total Due:</span>
            <span className="text-sm font-bold print:text-xs">{formatCurrency(totalAmount)} IQD</span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-t border-gray-300 print:py-1">
            <span className="text-sm font-bold print:text-xs">المبلغ المدفوع / Amount Paid:</span>
            <span className="text-sm font-bold print:text-xs">{formatCurrency(paidAmount)} IQD</span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-t-2 border-black print:py-1">
            <span className="text-base font-bold print:text-sm">المتبقي / Remaining Balance:</span>
            <span className="text-base font-bold print:text-sm">{formatCurrency(remainingBalance)} IQD</span>
          </div>
        </div>
      </div>

      {/* Payment Details */}
      <div className="mb-6 print:mb-4">
        <h3 className="text-lg font-bold mb-3 print:text-base print:mb-2 border-b border-gray-300 pb-1">
          تفاصيل الدفع / Payment Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2">
          <div>
            <p className="text-sm print:text-xs">
              <span className="font-semibold">طريقة الدفع / Payment Method:</span> {paymentMethod}
            </p>
          </div>
          <div>
            <p className="text-sm print:text-xs">
              <span className="font-semibold">اسم المحصل / Collector:</span> {collectorName}
            </p>
          </div>
        </div>
        
        {notes && (
          <div className="mt-3 print:mt-2">
            <p className="text-sm print:text-xs">
              <span className="font-semibold">ملاحظات / Notes:</span> {notes}
            </p>
          </div>
        )}
      </div>

      {/* FIFO Payment Breakdown */}
      {receiptData?.appliedPayments && receiptData.appliedPayments.length > 0 && (
        <div className="mb-6 print:mb-4">
          <h3 className="text-lg font-bold mb-3 print:text-base print:mb-2 border-b border-gray-300 pb-1">
            تفاصيل توزيع الدفعة / Payment Distribution Details
          </h3>
          <div className="bg-gray-50 p-4 rounded-lg print:bg-white print:p-2">
            <div className="space-y-2">
              {receiptData.appliedPayments.map((appliedPayment: any, index: number) => (
                <div key={index} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0 print:py-1">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold print:w-4 print:h-4">
                      {index + 1}
                    </div>
                    <div>
                      <div className="text-sm font-medium print:text-xs">
                        {formatPeriodDate(appliedPayment.period_start)} - {formatPeriodDate(appliedPayment.period_end)}
                      </div>
                      <div className="text-xs text-gray-600 print:text-xs">
                        {appliedPayment.isFullyPaid ? 'مدفوع بالكامل' : 'مدفوع جزئياً'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-green-600 print:text-xs">
                      {formatCurrency(appliedPayment.appliedAmount)} IQD
                    </div>
                    {!appliedPayment.isFullyPaid && (
                      <div className="text-xs text-gray-600 print:text-xs">
                        متبقي: {formatCurrency(appliedPayment.remainingBalance)} IQD
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Summary */}
            <div className="mt-4 pt-3 border-t border-gray-300 print:mt-2 print:pt-2">
              <div className="grid grid-cols-2 gap-4 text-sm print:text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold">إجمالي المطبق:</span>
                  <span className="font-bold text-green-600">
                    {formatCurrency(receiptData.appliedPayments.reduce((sum: number, p: any) => sum + p.appliedAmount, 0))} IQD
                  </span>
                </div>
                {receiptData.remainingAmount > 0 && (
                  <div className="flex justify-between">
                    <span className="font-semibold">المتبقي:</span>
                    <span className="font-bold text-orange-600">
                      {formatCurrency(receiptData.remainingAmount)} IQD
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Remaining Unpaid Months */}
      {receiptData?.remainingUnpaidPayments && receiptData.remainingUnpaidPayments.length > 0 && (
        <div className="mb-6 print:mb-4">
          <h3 className="text-lg font-bold mb-3 print:text-base print:mb-2 border-b border-gray-300 pb-1">
            الشهور المتبقية غير المدفوعة / Remaining Unpaid Months
          </h3>
          <div className="bg-orange-50 p-4 rounded-lg print:bg-white print:p-2">
            <div className="space-y-2">
              {receiptData.remainingUnpaidPayments.map((payment: any, index: number) => (
                <div key={index} className="flex justify-between items-center py-2 border-b border-orange-200 last:border-b-0 print:py-1">
                  <div className="text-sm font-medium print:text-xs">
                    {formatPeriodDate(payment.period_start)} - {formatPeriodDate(payment.period_end)}
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-red-600 print:text-xs">
                      {formatCurrency(payment.balance)} IQD
                    </div>
                    {payment.carryover_amount > 0 && (
                      <div className="text-xs text-orange-600 print:text-xs">
                        متأخرات: {formatCurrency(payment.carryover_amount)} IQD
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 print:mt-6">
        {/* Copy Type */}
        <div className="text-center mb-6 print:mb-4">
          <div className="inline-block border-2 border-black px-4 py-2 print:px-3 print:py-1">
            <p className="text-sm font-bold print:text-xs">
              نسخة {copyType === 'renter' ? 'المستأجر' : copyType === 'collector' ? 'المحصل' : 'الإدارة'} / 
              {copyType === 'renter' ? 'Renter Copy' : copyType === 'collector' ? 'Collector Copy' : 'Admin Copy'}
            </p>
          </div>
        </div>

        {/* Signature Lines */}
        <div className="grid grid-cols-2 gap-8 print:gap-6 mt-8 print:mt-6">
          <div className="text-center">
            <div className="border-b border-black mb-2 print:mb-1 h-8 print:h-6"></div>
            <p className="text-sm print:text-xs font-semibold">
              توقيع المستأجر / Renter Signature
            </p>
          </div>
          <div className="text-center">
            <div className="border-b border-black mb-2 print:mb-1 h-8 print:h-6"></div>
            <p className="text-sm print:text-xs font-semibold">
              توقيع المحصل / Collector Signature
            </p>
          </div>
        </div>

        {/* Print Date */}
        <div className="text-center mt-6 print:mt-4">
          <p className="text-xs text-gray-600 print:text-xs">
            تم الطباعة في / Printed on: {formatDateTime(new Date().toISOString())}
          </p>
        </div>
      </div>
    </div>
  );
}
