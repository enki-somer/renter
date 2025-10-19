'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Upload, X, User, Camera } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ProfilePictureUploadProps {
  value?: string; // base64 data URL
  onChange: (value: string, mimeType: string) => void;
  onRemove: () => void;
  className?: string;
  disabled?: boolean;
}

export default function ProfilePictureUpload({
  value,
  onChange,
  onRemove,
  className,
  disabled = false,
}: ProfilePictureUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    // Check file type
    if (!file.type.startsWith('image/')) {
      return 'الملف يجب أن يكون صورة';
    }

    // Check if it's JPEG or PNG
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      return 'نوع الملف غير مدعوم. يرجى اختيار صورة JPEG أو PNG';
    }

    // Check file size (2MB limit)
    const maxSize = 2 * 1024 * 1024; // 2MB
    if (file.size > maxSize) {
      return 'حجم الملف كبير جداً. الحد الأقصى 2 ميجابايت';
    }

    return null;
  };

  const processFile = useCallback((file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      onChange(result, file.type);
    };
    reader.onerror = () => {
      setError('خطأ في قراءة الملف');
    };
    reader.readAsDataURL(file);
  }, [onChange]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    if (disabled) return;

    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  }, [disabled, processFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragOver(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRemove();
    setError('');
  };

  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn(
          'relative w-48 h-48 mx-auto rounded-full border-4 border-dashed transition-all duration-200 cursor-pointer group',
          isDragOver
            ? 'border-primary bg-primary/10 scale-105'
            : 'border-gray-300 hover:border-primary hover:bg-gray-50',
          disabled && 'opacity-50 cursor-not-allowed',
          value && 'border-solid border-primary bg-white'
        )}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png"
          onChange={handleFileSelect}
          className="hidden"
          disabled={disabled}
        />

        {value ? (
          <>
            <img
              src={value}
              alt="Profile"
              className="w-full h-full rounded-full object-cover"
            />
            <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
              <Camera className="w-8 h-8 text-white" />
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors duration-200 shadow-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3 group-hover:bg-primary/10 transition-colors duration-200">
              <User className="w-8 h-8 text-gray-400 group-hover:text-primary transition-colors duration-200" />
            </div>
            <div className="text-sm font-medium text-gray-600 group-hover:text-primary transition-colors duration-200">
              {isDragOver ? 'إفلات الصورة هنا' : 'انقر أو اسحب الصورة'}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              JPEG أو PNG - حد أقصى 2 ميجابايت
            </div>
          </div>
        )}

        {!value && (
          <div className="absolute bottom-2 right-2 w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
            <Upload className="w-5 h-5" />
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 text-center">
          <p className="text-sm text-red-600 font-medium flex items-center justify-center">
            <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        </div>
      )}
    </div>
  );
}
