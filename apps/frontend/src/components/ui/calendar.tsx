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
      className={cn('p-4', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-4',
        month: 'flex flex-col gap-4 px-2 h-[380px]',
        month_caption: 'flex justify-center pt-1 relative items-center mb-3 px-14 flex-shrink-0',
        caption_label: 'text-sm font-semibold text-foreground',
        nav: 'flex items-center gap-1',
        button_previous: cn(
          'absolute right-0 h-10 w-10 bg-background/80 backdrop-blur-sm p-0 opacity-90 hover:opacity-100',
          'hover:bg-muted rounded-lg transition-all duration-200',
          'flex items-center justify-center z-10 shadow-sm hover:shadow-md',
          'border border-border/50 hover:border-border'
        ),
        button_next: cn(
          'absolute left-0 h-10 w-10 bg-background/80 backdrop-blur-sm p-0 opacity-90 hover:opacity-100',
          'hover:bg-muted rounded-lg transition-all duration-200',
          'flex items-center justify-center z-10 shadow-sm hover:shadow-md',
          'border border-border/50 hover:border-border'
        ),
        month_grid: 'w-full border-collapse px-1 flex-1',
        weekdays: 'flex',
        weekday: 'text-muted-foreground rounded-md w-9 font-medium text-[0.8rem] text-center',
        week: 'flex w-full mt-2',
        day: cn(
          'relative p-0 text-center text-sm focus-within:relative focus-within:z-20',
          'h-9 w-9 flex items-center justify-center'
        ),
        day_button: cn(
          'h-9 w-9 p-0 font-normal rounded-lg transition-all duration-200',
          'hover:bg-muted hover:text-foreground hover:scale-105',
          'focus:outline-none focus:ring-2 focus:ring-primary/50',
          'active:scale-95'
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
          return <Icon className="h-5 w-5" />;
        },
      }}
      {...props}
    />
  );
}
Calendar.displayName = 'Calendar';

export { Calendar };



