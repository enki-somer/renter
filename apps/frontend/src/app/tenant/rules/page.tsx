'use client';

import { useQuery } from '@tanstack/react-query';
import { tenantApi } from '@/lib/api';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';
import { FileText, AlertCircle, Car, Users, Dog, ClipboardList, Scale, CreditCard } from 'lucide-react';

const sectionIcons: Record<string, any> = {
  noise: AlertCircle,
  visitors: Users,
  parking: Car,
  pets: Dog,
  procedures: ClipboardList,
  penalties: Scale,
  payment_policy: CreditCard,
};

const sectionLabels: Record<string, string> = {
  noise: 'قواعد الضوضاء',
  visitors: 'الزوار',
  parking: 'المواقف',
  pets: 'الحيوانات الأليفة',
  procedures: 'الإجراءات',
  penalties: 'الغرامات والمتأخرات',
  payment_policy: 'سياسة الدفع',
};

export default function TenantRulesPage() {
  const { data: rules, isLoading } = useQuery({
    queryKey: ['tenant', 'building-rules'],
    queryFn: tenantApi.getBuildingRules,
  });

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل القواعد..." />;
  }

  if (!rules || rules.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center border border-gray-200">
        <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">لا توجد قواعد متاحة</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-1">قواعد المبنى</h2>
        <p className="text-sm md:text-base text-gray-500">يرجى الاطلاع على القواعد والإجراءات</p>
      </div>

      <div className="space-y-3 md:space-y-4 md:grid md:grid-cols-2 md:gap-6">
        {rules.map((rule) => {
          const Icon = sectionIcons[rule.section] || FileText;
          return (
            <div
              key={rule.id}
              className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-200"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
                </div>
                <h3 className="font-bold text-gray-900 text-lg md:text-xl">
                  {rule.title_ar || sectionLabels[rule.section] || rule.section}
                </h3>
              </div>
              {rule.content_ar && (
                <div className="prose prose-sm md:prose-base max-w-none">
                  <div className="text-gray-700 whitespace-pre-wrap leading-relaxed md:leading-loose">
                    {rule.content_ar}
                  </div>
                </div>
              )}
              {!rule.content_ar && rule.content && (
                <div className="prose prose-sm md:prose-base max-w-none">
                  <div className="text-gray-700 whitespace-pre-wrap leading-relaxed md:leading-loose">
                    {rule.content}
                  </div>
                </div>
              )}
              {!rule.content && !rule.content_ar && (
                <p className="text-gray-500 text-sm md:text-base">لا يوجد محتوى متاح</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

