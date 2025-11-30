'use client';

import { Calendar } from 'lucide-react';

interface MonthYearSelectorProps {
  month: number;
  year: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  className?: string;
}

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export default function MonthYearSelector({
  month,
  year,
  onMonthChange,
  onYearChange,
  className = '',
}: MonthYearSelectorProps) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - 5 + i);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex items-center gap-2 bg-gray-800/60 rounded-lg px-3 py-2 border border-gray-700/50 hover:border-gray-600/50 transition-colors">
        <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <div className="flex items-center gap-1.5">
          <select
            value={month}
            onChange={(e) => onMonthChange(Number(e.target.value))}
            className="text-sm bg-transparent text-white border-none focus:outline-none focus:ring-0 touch-action-manipulation min-h-[40px] cursor-pointer font-medium pr-2"
            style={{ direction: 'rtl' }}
          >
            {ARABIC_MONTHS.map((monthName, index) => (
              <option key={index + 1} value={index + 1} style={{ background: '#1f2937', color: 'white' }}>
                {monthName}
              </option>
            ))}
          </select>
          <span className="text-gray-400 text-sm">/</span>
          <select
            value={year}
            onChange={(e) => onYearChange(Number(e.target.value))}
            className="text-sm bg-transparent text-white border-none focus:outline-none focus:ring-0 touch-action-manipulation min-h-[40px] cursor-pointer font-medium pr-2"
            style={{ direction: 'rtl' }}
          >
            {years.map((y) => (
              <option key={y} value={y} style={{ background: '#1f2937', color: 'white' }}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

