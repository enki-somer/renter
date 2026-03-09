'use client';

import * as React from 'react';
import { format, parse } from 'date-fns';
import { ar } from 'date-fns/locale';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from './button';
import { Calendar } from './calendar';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

interface DatePickerProps {
  value?: string; // ISO date string (YYYY-MM-DD)
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  className?: string;
  minDate?: Date;
  maxDate?: Date;
  hideIcon?: boolean;
}

export function DatePicker({
  value,
  onChange,
  placeholder = 'اختر التاريخ',
  disabled = false,
  error = false,
  className,
  minDate,
  maxDate,
  hideIcon = false,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  // Convert ISO string to Date object
  const selectedDate = React.useMemo(() => {
    if (!value) return undefined;
    try {
      return parse(value, 'yyyy-MM-dd', new Date());
    } catch {
      return undefined;
    }
  }, [value]);

  // Format date for display in Arabic
  const displayValue = React.useMemo(() => {
    if (!selectedDate) return '';
    return format(selectedDate, 'd MMMM yyyy', { locale: ar });
  }, [selectedDate]);

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      const isoString = format(date, 'yyyy-MM-dd');
      onChange(isoString);
    }
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            'w-full h-12 justify-between text-right font-normal',
            'border border-slate-200 bg-white px-4 text-slate-800',
            'hover:bg-slate-50 hover:border-slate-300',
            'focus:border-slate-400 focus:ring-2 focus:ring-slate-400/20',
            error && 'border-red-500 hover:border-red-500 focus:border-red-500 focus:ring-red-500/20',
            disabled && 'opacity-50 cursor-not-allowed',
            className
          )}
        >
          {!hideIcon && <CalendarIcon className="h-4 w-4 text-slate-500 shrink-0" />}
          <span className={cn(
            'flex-1 text-right truncate',
            value ? 'text-slate-800 font-medium' : 'text-slate-500'
          )}>
            {displayValue || placeholder}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-[360px] p-0 z-[80] rounded-lg border-slate-200 bg-white text-slate-900 shadow-lg" 
        align="start" 
        side="bottom"
        sideOffset={8}
        collisionPadding={16}
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleSelect}
          disabled={(date) => {
            if (minDate && date < minDate) return true;
            if (maxDate && date > maxDate) return true;
            return false;
          }}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}

DatePicker.displayName = 'DatePicker';

