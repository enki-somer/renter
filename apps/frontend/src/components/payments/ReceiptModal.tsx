'use client';

import React from 'react';
import { X, Printer } from 'lucide-react';
import { Button } from '../ui/button';
import { ReceiptTemplate } from './ReceiptTemplate';
import { Receipt } from '../../types';

interface ReceiptModalProps {
  receipt: Receipt | null;
  isOpen: boolean;
  onClose: () => void;
  copyType?: 'renter' | 'collector' | 'admin';
}

export function ReceiptModal({ receipt, isOpen, onClose, copyType = 'renter' }: ReceiptModalProps) {
  if (!isOpen || !receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <>
      {/* Modal Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto border-0">
          {/* Modal Header */}
          <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-50 to-blue-100 border-b-2 border-blue-200 sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <div className="bg-blue-500 p-3 rounded-full">
                <Printer className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-blue-800">
                  إيصال الدفع / Payment Receipt
                </h2>
                <p className="text-sm text-blue-600 mt-1 font-medium">
                  رقم الإيصال / Receipt No: {receipt.receipt_number}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={handlePrint}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2 rounded-lg shadow-md"
              >
                <Printer className="h-4 w-4" />
                طباعة / Print
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="h-12 w-12 p-0 hover:bg-blue-200 rounded-full"
              >
                <X className="h-6 w-6 text-blue-700" />
              </Button>
            </div>
          </div>

          {/* Receipt Content */}
          <div className="p-6">
            <ReceiptTemplate receipt={receipt} copyType={copyType} />
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .receipt-template, .receipt-template * {
            visibility: visible;
          }
          .receipt-template {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 20px !important;
            box-shadow: none !important;
            background: white !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}
