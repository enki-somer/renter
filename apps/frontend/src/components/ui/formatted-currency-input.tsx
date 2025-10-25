'use client';

import { useState, useEffect, forwardRef } from 'react';
import { Input } from './input';

interface FormattedCurrencyInputProps {
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  min?: number;
  step?: number;
  className?: string;
  dir?: 'ltr' | 'rtl';
}

export const FormattedCurrencyInput = forwardRef<HTMLInputElement, FormattedCurrencyInputProps>(
  ({ value, onChange, placeholder, disabled, min, step, className, dir = 'ltr' }, ref) => {
    const [displayValue, setDisplayValue] = useState('');

    // Format number with commas
    const formatNumber = (num: string | number): string => {
      if (!num && num !== 0) return '';
      const cleanNum = num.toString().replace(/[^\d.]/g, '');
      if (!cleanNum) return '';
      
      const parts = cleanNum.split('.');
      const integerPart = parts[0];
      const decimalPart = parts[1];
      
      // Add commas to integer part
      const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      
      return decimalPart ? `${formattedInteger}.${decimalPart}` : formattedInteger;
    };

    // Clean number (remove commas)
    const cleanNumber = (formatted: string): string => {
      return formatted.replace(/,/g, '');
    };

    // Update display value when prop value changes
    useEffect(() => {
      if (value !== undefined && value !== null) {
        setDisplayValue(formatNumber(value));
      } else {
        setDisplayValue('');
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      const cleanedValue = cleanNumber(inputValue);
      
      // Validate that it's a valid number
      if (cleanedValue === '' || /^\d*\.?\d*$/.test(cleanedValue)) {
        setDisplayValue(formatNumber(cleanedValue));
        onChange(cleanedValue);
      }
    };

    const handleBlur = () => {
      // Ensure the value is properly formatted on blur
      const cleanedValue = cleanNumber(displayValue);
      if (cleanedValue) {
        setDisplayValue(formatNumber(cleanedValue));
      }
    };

    return (
      <Input
        ref={ref}
        type="text"
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        className={className}
        dir={dir}
        inputMode="numeric"
      />
    );
  }
);

FormattedCurrencyInput.displayName = 'FormattedCurrencyInput';
