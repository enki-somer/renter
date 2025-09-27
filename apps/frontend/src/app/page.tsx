'use client';

import { useQuery } from '@tanstack/react-query';
import { healthApi } from '../lib/api';
import Link from 'next/link';
import { Building2, Users, Receipt, BarChart3 } from 'lucide-react';
import AdminLayout from '../components/layout/AdminLayout';

export default function Home() {
  // Check API health
  const { data: health } = useQuery({
    queryKey: ['health'],
    queryFn: healthApi.check,
    retry: false,
  });

  const isApiConnected = health?.status === 'success';
  const isDatabaseConnected = health?.database?.connected;

  return (
    <AdminLayout>
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-8 min-h-screen -mt-6">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
            نظام إدارة الإيجارات
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            نظام شامل لإدارة العقارات والإيجارات مع دعم كامل للغة العربية
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <div className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-4 py-2 rounded-lg">
              ✅ الواجهة الأمامية تعمل بنجاح
            </div>
            <div className={`px-4 py-2 rounded-lg ${
              isApiConnected 
                ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' 
                : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
            }`}>
              {isApiConnected ? '✅ الخادم متصل' : '❌ الخادم غير متصل'}
            </div>
            <div className={`px-4 py-2 rounded-lg ${
              isDatabaseConnected 
                ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' 
                : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
            }`}>
              {isDatabaseConnected ? '✅ قاعدة البيانات متصلة' : '⚠️ قاعدة البيانات غير متصلة'}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Link 
              href="/buildings" 
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow group"
            >
              <Building2 className="h-12 w-12 text-blue-600 dark:text-blue-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">إدارة المباني</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">إضافة وإدارة المباني والطوابق</p>
            </Link>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg opacity-75 border-2 border-dashed border-green-200">
              <Users className="h-12 w-12 text-green-600 dark:text-green-400 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">المستأجرون</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">متوفر في صفحة المباني</p>
              <span className="text-xs text-green-600 dark:text-green-400 font-medium">✓ مدمج</span>
            </div>

            <Link 
              href="/payments" 
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow group"
            >
              <Receipt className="h-12 w-12 text-purple-600 dark:text-purple-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">المدفوعات</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">تحصيل الإيجارات النقدية</p>
              <span className="text-xs text-green-600 dark:text-green-400 font-medium">✓ جاهز</span>
            </Link>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg opacity-50">
              <BarChart3 className="h-12 w-12 text-orange-600 dark:text-orange-400 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">التقارير</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">تقارير مالية وإحصائيات</p>
              <span className="text-xs text-yellow-600 dark:text-yellow-400">قريباً</span>
            </div>
          </div>
        </header>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              🖥️ واجهة سطح المكتب
            </h2>
            <ul className="space-y-2 text-gray-600 dark:text-gray-300">
              <li>• إنشاء وإدارة المباني والطوابق والوحدات</li>
              <li>• تعيين المستأجرين وتفاصيل الإيجار</li>
              <li>• إدارة المدفوعات والإيصالات</li>
              <li>• تقارير شاملة وتحليلات</li>
            </ul>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              📱 تطبيق المحصل المتنقل
            </h2>
            <ul className="space-y-2 text-gray-600 dark:text-gray-300">
              <li>• جمع الإيجارات في الميدان</li>
              <li>• طباعة الإيصالات فورياً</li>
              <li>• مزامنة تلقائية مع الخادم</li>
              <li>• يعمل بدون اتصال بالإنترنت</li>
            </ul>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            🚀 حالة النظام
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl mb-2">✅</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">
                الواجهة الأمامية
                <br />
                <span className="text-green-600 dark:text-green-400 font-semibold">تعمل</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">✅</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">
                الخادم
                <br />
                <span className="text-green-600 dark:text-green-400 font-semibold">يعمل</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">⚠️</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">
                قاعدة البيانات
                <br />
                <span className="text-yellow-600 dark:text-yellow-400 font-semibold">غير متصلة</span>
              </div>
            </div>
          </div>
        </div>

        <footer className="text-center mt-12 text-gray-500 dark:text-gray-400">
          <p>تم إنشاؤه بـ ❤️ لمديري العقارات الناطقين بالعربية</p>
        </footer>
      </div>
      </div>
    </AdminLayout>
  );
}
