'use client';

import * as React from 'react';
import { DayPicker } from 'react-day-picker';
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
      dir="rtl"
      locale={ar}
      showOutsideDays={showOutsideDays}
      className={cn('p-3', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-4',
        month: 'flex flex-col gap-4',
        month_caption: 'flex justify-center pt-1 relative items-center mb-2',
        caption_label: 'text-sm font-semibold text-foreground',
        nav: 'flex items-center gap-1',
        button_previous: cn(
          'absolute right-1 h-8 w-8 bg-transparent p-0 opacity-70 hover:opacity-100',
          'hover:bg-muted rounded-lg transition-colors',
          'flex items-center justify-center'
        ),
        button_next: cn(
          'absolute left-1 h-8 w-8 bg-transparent p-0 opacity-70 hover:opacity-100',
          'hover:bg-muted rounded-lg transition-colors',
          'flex items-center justify-center'
        ),
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'text-muted-foreground rounded-md w-9 font-medium text-[0.8rem] text-center',
        week: 'flex w-full mt-2',
        day: cn(
          'relative p-0 text-center text-sm focus-within:relative focus-within:z-20',
          'h-9 w-9 flex items-center justify-center'
        ),
        day_button: cn(
          'h-9 w-9 p-0 font-normal rounded-lg transition-colors',
          'hover:bg-muted hover:text-foreground',
          'focus:outline-none focus:ring-2 focus:ring-primary/50'
        ),
        range_start: 'day-range-start',
        range_end: 'day-range-end',
        selected: cn(
          'bg-primary text-primary-foreground',
          'hover:bg-primary hover:text-primary-foreground',
          'focus:bg-primary focus:text-primary-foreground'
        ),
        today: 'bg-muted text-foreground font-semibold',
        outside: 'text-muted-foreground/50 aria-selected:bg-muted/50',
        disabled: 'text-muted-foreground/30 cursor-not-allowed',
        range_middle: 'aria-selected:bg-muted aria-selected:text-foreground',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => {
          const Icon = orientation === 'left' ? ChevronLeft : ChevronRight;
          return <Icon className="h-4 w-4" />;
        },
      }}
      {...props}
    />
  );
}
Calendar.displayName = 'Calendar';

export { Calendar };



