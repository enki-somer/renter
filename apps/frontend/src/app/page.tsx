'use client';

import { useQuery } from '@tanstack/react-query';
import { healthApi } from '../lib/api';
import Link from 'next/link';
import { Building2, Users, Receipt, BarChart3 } from 'lucide-react';
import AdminLayout from '../components/layout/AdminLayout';
import { FullPageLoading } from '../components/ui/UnifiedLoadingSystem';

export default function Home() {
  // Check API health
  const { data: health, isLoading, error } = useQuery({
    queryKey: ['health'],
    queryFn: healthApi.check,
    retry: false,
  });

  const isApiConnected = health?.status === 'success';
  const isDatabaseConnected = health?.database?.connected;

  // Show loading spinner while checking API health
  if (isLoading) {
    return <FullPageLoading text="جاري التحقق من حالة النظام..." />;
  }

  // Show error state with loading spinner if API fails
  if (error) {
    return <FullPageLoading text="جاري إعادة المحاولة..." />;
  }

  return (
    <AdminLayout>
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 min-h-screen -mt-6">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
            نظام إدارة الإيجارات
          </h1>
          <p className="text-xl text-gray-300 mb-8">
            نظام شامل لإدارة العقارات والإيجارات مع دعم كامل للغة العربية
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <div className="bg-green-900/20 border border-green-500/30 text-green-200 px-4 py-2 rounded-lg backdrop-blur-sm">
              ✅ الواجهة الأمامية تعمل بنجاح
            </div>
            <div className={`px-4 py-2 rounded-lg backdrop-blur-sm border ${
              isApiConnected 
                ? 'bg-green-900/20 border-green-500/30 text-green-200' 
                : 'bg-red-900/20 border-red-500/30 text-red-200'
            }`}>
              {isApiConnected ? '✅ الخادم متصل' : '❌ الخادم غير متصل'}
            </div>
            <div className={`px-4 py-2 rounded-lg backdrop-blur-sm border ${
              isDatabaseConnected 
                ? 'bg-green-900/20 border-green-500/30 text-green-200' 
                : 'bg-yellow-900/20 border-yellow-500/30 text-yellow-200'
            }`}>
              {isDatabaseConnected ? '✅ قاعدة البيانات متصلة' : '⚠️ قاعدة البيانات غير متصلة'}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Link 
              href="/buildings" 
              className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group hover-lift"
            >
              <Building2 className="h-12 w-12 text-red-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-semibold text-white">إدارة المباني</h3>
              <p className="text-sm text-gray-300 mt-1">إضافة وإدارة المباني والطوابق</p>
            </Link>

            <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg opacity-75 border-2 border-dashed border-green-500/30">
              <Users className="h-12 w-12 text-green-400 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white">المستأجرون</h3>
              <p className="text-sm text-gray-300 mt-1">متوفر في صفحة المباني</p>
              <span className="text-xs text-green-400 font-medium">✓ مدمج</span>
            </div>

            <Link 
              href="/payments" 
              className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group hover-lift"
            >
              <Receipt className="h-12 w-12 text-purple-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-semibold text-white">المدفوعات</h3>
              <p className="text-sm text-gray-300 mt-1">تحصيل الإيجارات النقدية</p>
              <span className="text-xs text-green-400 font-medium">✓ جاهز</span>
            </Link>

            <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg opacity-50">
              <BarChart3 className="h-12 w-12 text-orange-400 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white">التقارير</h3>
              <p className="text-sm text-gray-300 mt-1">تقارير مالية وإحصائيات</p>
              <span className="text-xs text-yellow-400">قريباً</span>
            </div>
          </div>
        </header>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover-lift">
            <h2 className="text-2xl font-semibold text-white mb-4">
              🖥️ واجهة سطح المكتب
            </h2>
            <ul className="space-y-2 text-gray-300">
              <li>• إنشاء وإدارة المباني والطوابق والوحدات</li>
              <li>• تعيين المستأجرين وتفاصيل الإيجار</li>
              <li>• إدارة المدفوعات والإيصالات</li>
              <li>• تقارير شاملة وتحليلات</li>
            </ul>
          </div>

          <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover-lift">
            <h2 className="text-2xl font-semibold text-white mb-4">
              📱 تطبيق المحصل المتنقل
            </h2>
            <ul className="space-y-2 text-gray-300">
              <li>• جمع الإيجارات في الميدان</li>
              <li>• طباعة الإيصالات فورياً</li>
              <li>• مزامنة تلقائية مع الخادم</li>
              <li>• يعمل بدون اتصال بالإنترنت</li>
            </ul>
          </div>
        </div>

        <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover-lift">
          <h2 className="text-2xl font-semibold text-white mb-4">
            🚀 حالة النظام
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl mb-2">✅</div>
              <div className="text-sm text-gray-300">
                الواجهة الأمامية
                <br />
                <span className="text-green-400 font-semibold">تعمل</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">✅</div>
              <div className="text-sm text-gray-300">
                الخادم
                <br />
                <span className="text-green-400 font-semibold">يعمل</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">⚠️</div>
              <div className="text-sm text-gray-300">
                قاعدة البيانات
                <br />
                <span className="text-yellow-400 font-semibold">غير متصلة</span>
              </div>
            </div>
          </div>
        </div>

        <footer className="text-center mt-12 text-gray-400">
          <p>تم إنشاؤه بـ ❤️ لمديري العقارات الناطقين بالعربية</p>
        </footer>
      </div>
      </div>
    </AdminLayout>
  );
}
