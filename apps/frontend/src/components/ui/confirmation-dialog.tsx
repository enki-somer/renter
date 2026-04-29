'use client';

import React from 'react';
import { X, AlertTriangle, AlertCircle, Info, CheckCircle } from 'lucide-react';
import { Button } from './button';
import { Card, CardContent, CardHeader, CardTitle } from './card';

export interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'destructive' | 'warning' | 'info' | 'success';
  isLoading?: boolean;
}

const iconMap = {
  default: AlertCircle,
  destructive: AlertTriangle,
  warning: AlertTriangle,
  info: Info,
  success: CheckCircle,
};

const colorMap = {
  default: 'text-blue-600',
  destructive: 'text-red-600',
  warning: 'text-amber-600',
  info: 'text-blue-600',
  success: 'text-green-600',
};

const bgColorMap = {
  default: 'bg-blue-50',
  destructive: 'bg-red-50',
  warning: 'bg-amber-50',
  info: 'bg-blue-50',
  success: 'bg-green-50',
};

export default function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'تأكيد',
  cancelText = 'إلغاء',
  variant = 'default',
  isLoading = false,
}: ConfirmationDialogProps) {
  if (!isOpen) return null;

  const Icon = iconMap[variant];
  const iconColor = colorMap[variant];
  const bgColor = bgColorMap[variant];

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={handleBackdropClick}
      style={{
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      <Card 
        className="w-full max-w-md mx-4 shadow-2xl border-0 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300"
        style={{
          background: 'white'
        }}
      >
        <CardHeader className="pb-4 pt-6 px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div 
                className={`p-3 rounded-2xl shadow-lg transition-all duration-300 ${
                  variant === 'success' ? 'bg-green-100' :
                  variant === 'destructive' ? 'bg-red-100' :
                  variant === 'warning' ? 'bg-amber-100' :
                  'bg-blue-100'
                }`}
              >
                <Icon className={`h-6 w-6 ${
                  variant === 'success' ? 'text-green-600' :
                  variant === 'destructive' ? 'text-red-600' :
                  variant === 'warning' ? 'text-amber-600' :
                  'text-blue-600'
                }`} />
              </div>
              <CardTitle className="text-xl font-bold text-gray-900">
                {title}
              </CardTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-9 w-9 p-0 hover:bg-gray-100 rounded-lg transition-colors"
              disabled={isLoading}
            >
              <X className="h-5 w-5 text-gray-500" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="px-6 pb-6 space-y-6">
          {description && (
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                {description}
              </p>
            </div>
          )}
          
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 h-11 font-semibold border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-700 transition-all duration-200"
              disabled={isLoading}
            >
              {cancelText}
            </Button>
            <Button
              variant={variant === 'destructive' ? 'destructive' : variant === 'success' ? 'default' : 'default'}
              onClick={handleConfirm}
              className={`flex-1 h-11 font-semibold transition-all duration-200 shadow-lg hover:shadow-xl ${
                variant === 'success' 
                  ? 'bg-green-600 hover:bg-green-700 text-white' 
                  : variant === 'destructive'
                  ? 'bg-red-600 hover:bg-red-700'
                  : ''
              }`}
              loading={isLoading}
              disabled={isLoading}
            >
              {confirmText}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
