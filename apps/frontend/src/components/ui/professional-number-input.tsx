'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Input } from './input';

interface ProfessionalNumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'onBlur'> {
  value: string;
  onChange: (value: string) => void;
  onBlur?: (value: number) => void;
  currency?: string;
  showCurrency?: boolean;
}

export function ProfessionalNumberInput({
  value,
  onChange,
  onBlur,
  currency = 'IQD',
  showCurrency = true,
  className,
  ...props
}: ProfessionalNumberInputProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Update display value when external value changes
  useEffect(() => {
    if (value !== displayValue) {
      setDisplayValue(value);
    }
  }, [value]);

  const formatNumber = (num: number): string => {
    if (num === 0) return '';
    return num.toLocaleString('en-US');
  };

  const parseNumber = (str: string): number => {
    return parseInt(str.replace(/,/g, '')) || 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // Remove all non-digit characters (including IQD text)
    const digitsOnly = inputValue.replace(/[^\d]/g, '');
    
    // Convert to number and format
    const num = parseInt(digitsOnly) || 0;
    const formatted = formatNumber(num);
    
    setDisplayValue(formatted);
    onChange(formatted);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow navigation keys
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Tab'].includes(e.key)) {
      return;
    }
    
    // Allow backspace and delete
    if (['Backspace', 'Delete'].includes(e.key)) {
      return;
    }
    
    // Allow Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
    if (e.ctrlKey && ['a', 'c', 'v', 'x'].includes(e.key.toLowerCase())) {
      return;
    }
    
    // Only allow digits - block everything else including letters
    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text');
    const digitsOnly = pastedText.replace(/[^\d]/g, '');
    const num = parseInt(digitsOnly) || 0;
    const formatted = formatNumber(num);
    
    setDisplayValue(formatted);
    onChange(formatted);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (onBlur) {
      const numericValue = parseNumber(displayValue);
      onBlur(numericValue);
    }
  };

  return (
    <div className="relative">
      <Input
        ref={inputRef}
        value={displayValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={`${className || ''}`}
        placeholder="0"
        {...props}
      />
    </div>
  );
}
