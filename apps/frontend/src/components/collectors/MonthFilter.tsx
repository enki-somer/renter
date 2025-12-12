'use client';

import { Calendar, ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

interface MonthFilterProps {
  month: number;
  year: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
}

const months = [
  { value: 1, label: 'يناير' },
  { value: 2, label: 'فبراير' },
  { value: 3, label: 'مارس' },
  { value: 4, label: 'أبريل' },
  { value: 5, label: 'مايو' },
  { value: 6, label: 'يونيو' },
  { value: 7, label: 'يوليو' },
  { value: 8, label: 'أغسطس' },
  { value: 9, label: 'سبتمبر' },
  { value: 10, label: 'أكتوبر' },
  { value: 11, label: 'نوفمبر' },
  { value: 12, label: 'ديسمبر' },
];

export default function MonthFilter({ 
  month, 
  year, 
  onMonthChange, 
  onYearChange 
}: MonthFilterProps) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  const selectedMonth = months.find((m) => m.value === month);

  return (
    <div className="inline-flex items-center gap-2 bg-white rounded-xl border border-slate-200 shadow-sm px-3 py-2 hover:border-violet-200 hover:shadow-md transition-all duration-200 group">
      {/* Calendar Icon */}
      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-violet-50 to-violet-100 border border-violet-100 group-hover:from-violet-100 group-hover:to-violet-200 transition-colors">
        <Calendar className="h-4 w-4 text-violet-600" />
      </div>
      
      <div className="flex items-center gap-1.5">
        {/* Month Select */}
        <div className="relative">
          <select
            value={month}
            onChange={(e) => onMonthChange(parseInt(e.target.value))}
            className={cn(
              'appearance-none bg-transparent border-none outline-none',
              'text-sm font-semibold text-slate-900',
              'pl-6 pr-2 py-1 cursor-pointer',
              'hover:text-violet-700 focus:text-violet-700',
              'focus:ring-0 transition-colors min-w-[90px]'
            )}
            dir="rtl"
          >
            {months.map((m) => (
              <option 
                key={m.value} 
                value={m.value} 
                className="bg-white text-slate-900 py-2"
              >
                {m.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute left-1 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
        </div>
        
        {/* Divider */}
        <span className="text-slate-300 text-sm font-light select-none">/</span>
        
        {/* Year Select */}
        <div className="relative">
          <select
            value={year}
            onChange={(e) => onYearChange(parseInt(e.target.value))}
            className={cn(
              'appearance-none bg-transparent border-none outline-none',
              'text-sm font-semibold text-slate-900',
              'pl-2 pr-6 py-1 cursor-pointer',
              'hover:text-violet-700 focus:text-violet-700',
              'focus:ring-0 transition-colors min-w-[70px]'
            )}
            dir="ltr"
          >
            {years.map((y) => (
              <option 
                key={y} 
                value={y} 
                className="bg-white text-slate-900 py-2"
              >
                {y}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
        </div>
      </div>
    </div>
  );
}
