'use client';

import { Filter, RotateCcw } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ARABIC_MONTH_NAMES } from './ownerMonthNames';
import { ownerPremium } from './ownerPremiumTheme';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface BuildingOption {
  id: string;
  name_ar: string;
}

interface OwnerPropertyFilterRowProps {
  buildings: BuildingOption[];
  selectedBuildingId: string | null;
  onBuildingChange: (buildingId: string | null) => void;
  month: number;
  year: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
}

export default function OwnerPropertyFilterRow({
  buildings,
  selectedBuildingId,
  onBuildingChange,
  month,
  year,
  onMonthChange,
  onYearChange,
}: OwnerPropertyFilterRowProps) {
  const n = new Date();
  const isCurrentCalendarMonth = year === n.getFullYear() && month === n.getMonth() + 1;
  const yearOptions = Array.from({ length: 10 }, (_, i) => n.getFullYear() - 5 + i);

  return (
    <div className="mt-1 space-y-2">
      <h2 className="text-sm font-semibold text-slate-900">اختر العقار</h2>
      {!isCurrentCalendarMonth && (
        <Button
          type="button"
          variant="ghost"
          className="h-auto gap-1 px-1 py-0 text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700"
          onClick={() => {
            onMonthChange(n.getMonth() + 1);
            onYearChange(n.getFullYear());
          }}
        >
          <RotateCcw className="h-4 w-4" />
          <span className="text-[13px] font-semibold">العودة للشهر الحالي</span>
        </Button>
      )}
      <div className="flex max-w-full gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className={ownerPremium.iconButton}
              aria-label="فلترة الفترة"
            >
              <Filter className="h-[22px] w-[22px] text-slate-900" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className={cn(ownerPremium.popoverPanel, 'w-[280px] p-4')}
            align="end"
            sideOffset={8}
          >
            <p className={cn('mb-3', ownerPremium.popoverTitle)}>الشهر والسنة</p>
            <div className="flex flex-col gap-3 text-slate-900">
              <label className={ownerPremium.popoverFieldLabel}>الشهر</label>
              <select
                value={month}
                onChange={(e) => onMonthChange(Number(e.target.value))}
                className={ownerPremium.popoverSelect}
                style={{ direction: 'rtl' }}
              >
                {ARABIC_MONTH_NAMES.map((name, i) => (
                  <option
                    key={i + 1}
                    value={i + 1}
                    className="bg-white text-slate-900"
                  >
                    {name}
                  </option>
                ))}
              </select>
              <label className={ownerPremium.popoverFieldLabel}>السنة</label>
              <select
                value={year}
                onChange={(e) => onYearChange(Number(e.target.value))}
                className={ownerPremium.popoverSelect}
                style={{ direction: 'rtl' }}
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y} className="bg-white text-slate-900">
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </PopoverContent>
        </Popover>

        <button
          type="button"
          onClick={() => onBuildingChange(null)}
          className={`${ownerPremium.chipBase} ${
            selectedBuildingId == null ? ownerPremium.chipSelected : ownerPremium.chipIdle
          }`}
        >
          جميع العقارات
        </button>
        {buildings.map((b) => {
          const selected = selectedBuildingId === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => onBuildingChange(b.id)}
              className={`${ownerPremium.chipBase} max-w-[200px] truncate ${
                selected ? ownerPremium.chipSelected : ownerPremium.chipIdle
              }`}
            >
              {b.name_ar}
            </button>
          );
        })}
      </div>
    </div>
  );
}
