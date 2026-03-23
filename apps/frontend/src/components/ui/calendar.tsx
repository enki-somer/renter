'use client';

import * as React from 'react';
import { DayPicker } from 'react-day-picker';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from './button';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      formatters={{
        formatCaption: (month) => {
          const monthNum = month.getMonth() + 1;
          const monthName = format(month, 'MMMM', { locale: ar });
          const year = month.getFullYear();
          return `${monthName} (${monthNum}) ${year}`;
        },
      }}
      dir="rtl"
      locale={ar}
      showOutsideDays={showOutsideDays}
      className={cn('p-4', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-4',
        month: 'flex flex-col gap-4 px-2 h-[380px]',
        month_caption: 'flex justify-center pt-1 relative items-center mb-3 px-14 flex-shrink-0',
        caption_label: 'text-sm font-semibold text-slate-800',
        nav: 'flex items-center gap-1',
        button_previous: cn(
          'absolute right-0 h-9 w-9 bg-white p-0 rounded-md transition-colors',
          'hover:bg-slate-100 flex items-center justify-center z-10',
          'border border-slate-200 hover:border-slate-300',
          'text-slate-700 hover:text-slate-900 [&_svg]:text-current'
        ),
        button_next: cn(
          'absolute left-0 h-9 w-9 bg-white p-0 rounded-md transition-colors',
          'hover:bg-slate-100 flex items-center justify-center z-10',
          'border border-slate-200 hover:border-slate-300',
          'text-slate-700 hover:text-slate-900 [&_svg]:text-current'
        ),
        month_grid: 'w-full border-collapse px-1 flex-1',
        weekdays: 'flex',
        weekday: 'text-slate-500 rounded-md w-9 font-medium text-[0.8rem] text-center',
        week: 'flex w-full mt-2',
        day: cn(
          'relative p-0 text-center text-sm text-slate-900 focus-within:relative focus-within:z-20',
          'h-9 w-9 flex items-center justify-center'
        ),
        day_button: cn(
          'h-9 w-9 p-0 font-normal rounded-md transition-colors text-slate-900',
          'hover:bg-slate-100 hover:text-slate-900',
          'focus:outline-none focus:ring-2 focus:ring-slate-400/50 focus:ring-offset-1',
          'active:scale-[0.97]'
        ),
        range_start: 'day-range-start',
        range_end: 'day-range-end',
        selected: cn(
          'bg-slate-700 text-white',
          'hover:bg-slate-700 hover:text-white',
          'focus:bg-slate-700 focus:text-white'
        ),
        today: 'bg-slate-100 text-slate-800 font-semibold ring-1 ring-slate-300',
        outside: 'text-slate-400 aria-selected:bg-slate-100 aria-selected:text-slate-600',
        disabled: 'text-slate-300 cursor-not-allowed',
        range_middle: 'aria-selected:bg-slate-100 aria-selected:text-slate-800',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => {
          const Icon = orientation === 'left' ? ChevronLeft : ChevronRight;
          return <Icon className="h-5 w-5 text-slate-700" strokeWidth={2.5} />;
        },
      }}
      {...props}
    />
  );
}
Calendar.displayName = 'Calendar';

export { Calendar };



