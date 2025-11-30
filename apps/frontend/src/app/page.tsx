'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { healthApi, buildingApi, renterApi, collectorApi, ownerApi } from '../lib/api';
import Link from 'next/link';
import { 
  Building2, Users, BarChart3, UserCheck, Receipt, 
  DollarSign, FileText, CreditCard, TrendingUp, 
  Smartphone, Database, Server, Shield,
  Layers, Briefcase, Store
} from 'lucide-react';
import AdminLayout from '../components/layout/AdminLayout';
import { FullPageLoading } from '../components/ui/UnifiedLoadingSystem';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import { useIsMobile } from '../hooks/useMediaQuery';

export default function Home() {
  const router = useRouter();
  const isMobile = useIsMobile();

  // Redirect mobile users to collectors page
  useEffect(() => {
    if (isMobile) {
      router.replace('/collectors');
    }
  }, [isMobile, router]);
  // Check API health
  const { data: health, isLoading, error } = useQuery({
    queryKey: ['health'],
    queryFn: healthApi.check,
    retry: false,
  });

  // Fetch additional data for statistics
  const { data: buildings = [] } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
    enabled: !!health?.database?.connected,
  });

  const { data: renters = [] } = useQuery({
    queryKey: ['renters'],
    queryFn: renterApi.getAll,
    enabled: !!health?.database?.connected,
  });

  const { data: collectors = [] } = useQuery({
    queryKey: ['collectors'],
    queryFn: () => collectorApi.getAll(),
    enabled: !!health?.database?.connected,
  });

  const { data: owners = [] } = useQuery({
    queryKey: ['owners'],
    queryFn: ownerApi.getAll,
    enabled: !!health?.database?.connected,
  });

  const isApiConnected = health?.status === 'success';
  const isDatabaseConnected = health?.database?.connected;
  const stats = health?.database?.stats || {};

  // Calculate additional statistics
  const totalUnits = stats.units || 0;
  const totalFloors = stats.floors || 0;
  const totalLeases = stats.leases || 0;
  const totalPayments = stats.payments || 0;
  const occupiedUnits = totalLeases; // Active leases = occupied units
  const availableUnits = totalUnits - occupiedUnits;
  const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

  // Show loading spinner while checking API health
  if (isLoading) {
    return <FullPageLoading text="جاري التحقق من حالة النظام..." />;
  }

  // Show error state with loading spinner if API fails
  if (error) {
    return <FullPageLoading text="جاري إعادة المحاولة..." />;
  }

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminLayout>
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 min-h-screen -mt-6">
      <div className="max-w-7xl mx-auto">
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
        </header>

        {/* System Statistics */}
        {isDatabaseConnected && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
            <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-4 rounded-xl shadow-lg">
              <Building2 className="h-8 w-8 text-blue-400 mb-2" />
              <div className="text-2xl font-bold text-white">{stats.buildings || 0}</div>
              <div className="text-xs text-gray-400">مبنى</div>
            </div>
            <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-4 rounded-xl shadow-lg">
              <Layers className="h-8 w-8 text-purple-400 mb-2" />
              <div className="text-2xl font-bold text-white">{totalFloors}</div>
              <div className="text-xs text-gray-400">طابق</div>
            </div>
            <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-4 rounded-xl shadow-lg">
              <Store className="h-8 w-8 text-green-400 mb-2" />
              <div className="text-2xl font-bold text-white">{totalUnits}</div>
              <div className="text-xs text-gray-400">وحدة</div>
            </div>
            <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-4 rounded-xl shadow-lg">
              <Users className="h-8 w-8 text-yellow-400 mb-2" />
              <div className="text-2xl font-bold text-white">{stats.renters || 0}</div>
              <div className="text-xs text-gray-400">مستأجر</div>
            </div>
            <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-4 rounded-xl shadow-lg">
              <FileText className="h-8 w-8 text-orange-400 mb-2" />
              <div className="text-2xl font-bold text-white">{totalLeases}</div>
              <div className="text-xs text-gray-400">عقد إيجار</div>
            </div>
            <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-4 rounded-xl shadow-lg">
              <DollarSign className="h-8 w-8 text-emerald-400 mb-2" />
              <div className="text-2xl font-bold text-white">{totalPayments}</div>
              <div className="text-xs text-gray-400">دفعة</div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Link 
            href="/buildings" 
            className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group hover-lift"
          >
            <Building2 className="h-12 w-12 text-blue-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-lg font-semibold text-white">إدارة المباني</h3>
            <p className="text-sm text-gray-300 mt-1">إضافة وإدارة المباني والطوابق والوحدات</p>
            {isDatabaseConnected && (
              <div className="text-xs text-blue-400 mt-2">{buildings.length} مبنى</div>
            )}
          </Link>

          <Link 
            href="/renters" 
            className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group hover-lift"
          >
            <Users className="h-12 w-12 text-green-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-lg font-semibold text-white">إدارة المستأجرين</h3>
            <p className="text-sm text-gray-300 mt-1">إضافة وإدارة بيانات المستأجرين</p>
            {isDatabaseConnected && (
              <div className="text-xs text-green-400 mt-2">{renters.length} مستأجر</div>
            )}
          </Link>

          <Link 
            href="/collectors" 
            className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group hover-lift"
          >
            <UserCheck className="h-12 w-12 text-purple-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-lg font-semibold text-white">إدارة المحصلين</h3>
            <p className="text-sm text-gray-300 mt-1">تعيين وإدارة المحصلين والمباني</p>
            {isDatabaseConnected && (
              <div className="text-xs text-purple-400 mt-2">{(collectors as any[]).length} محصل</div>
            )}
          </Link>

          <Link 
            href="/owners" 
            className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group hover-lift"
          >
            <Briefcase className="h-12 w-12 text-orange-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-lg font-semibold text-white">إدارة الملاك</h3>
            <p className="text-sm text-gray-300 mt-1">إدارة الملاك وربطهم بالمباني</p>
            {isDatabaseConnected && (
              <div className="text-xs text-orange-400 mt-2">{owners.length} مالك</div>
            )}
          </Link>
        </div>

        {/* System Features */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover-lift">
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center gap-2">
              <Server className="h-6 w-6 text-blue-400" />
              واجهة سطح المكتب
            </h2>
            <ul className="space-y-2 text-gray-300">
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>إنشاء وإدارة المباني والطوابق والوحدات</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>تعيين المستأجرين وتفاصيل الإيجار</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>إدارة المدفوعات والإيصالات</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>إدارة المحصلين والملاك</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>تتبع المصروفات والموافقات</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>محرر طوابق مرئي بسحب وإفلات</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>أنواع وحدات متعددة (شقة، محل، مكتب)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>عقود إيجار شهرية وسنوية</span>
              </li>
            </ul>
          </div>

          <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover-lift">
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center gap-2">
              <Smartphone className="h-6 w-6 text-purple-400" />
              تطبيق المحصل المتنقل
            </h2>
            <ul className="space-y-2 text-gray-300">
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>جمع الإيجارات في الميدان</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>طباعة الإيصالات فورياً</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>مزامنة تلقائية مع الخادم</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>يعمل بدون اتصال بالإنترنت</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>رفع إيصالات المصروفات</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>لوحة تحكم للمحصل</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>تتبع حالة الدفع</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">✓</span>
                <span>مدفوعات مقدمة ومجزأة</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Additional Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover-lift">
            <Receipt className="h-10 w-10 text-emerald-400 mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">إدارة الإيصالات</h3>
            <p className="text-sm text-gray-300">
              إنشاء وطباعة إيصالات الدفع والمصروفات مع تتبع كامل
            </p>
          </div>

          <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover-lift">
            <CreditCard className="h-10 w-10 text-yellow-400 mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">نظام الدفع</h3>
            <p className="text-sm text-gray-300">
              تتبع المدفوعات الكاملة والجزئية والمقدمة مع نظام حمل متقدم
            </p>
          </div>

          <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover-lift">
            <TrendingUp className="h-10 w-10 text-blue-400 mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">لوحات التحكم</h3>
            <p className="text-sm text-gray-300">
              لوحات تحكم مخصصة للمحصلين والملاك مع إحصائيات شاملة
            </p>
          </div>

          <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover-lift">
            <FileText className="h-10 w-10 text-orange-400 mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">العقود</h3>
            <p className="text-sm text-gray-300">
              إدارة عقود الإيجار مع دعم العقود الترويجية والمنتظمة
            </p>
          </div>

          <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover-lift">
            <Shield className="h-10 w-10 text-red-400 mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">الأمان والصلاحيات</h3>
            <p className="text-sm text-gray-300">
              نظام صلاحيات متقدم (مدير، محصل، مالك) مع حماية كاملة
            </p>
          </div>

          <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg hover-lift">
            <Database className="h-10 w-10 text-purple-400 mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">قاعدة البيانات</h3>
            <p className="text-sm text-gray-300">
              PostgreSQL مع مزامنة فورية وتخزين محلي للعمل بدون إنترنت
            </p>
          </div>
        </div>

        {/* Occupancy Statistics */}
        {isDatabaseConnected && totalUnits > 0 && (
          <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-6 rounded-xl shadow-lg mb-12">
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-green-400" />
              إحصائيات الإشغال
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-green-400 mb-2">{occupancyRate}%</div>
                <div className="text-sm text-gray-300">نسبة الإشغال</div>
                <div className="text-xs text-gray-400 mt-1">{occupiedUnits} من {totalUnits} وحدة</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-400 mb-2">{occupiedUnits}</div>
                <div className="text-sm text-gray-300">وحدات مشغولة</div>
                <div className="text-xs text-gray-400 mt-1">مع عقود إيجار نشطة</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-yellow-400 mb-2">{availableUnits}</div>
                <div className="text-sm text-gray-300">وحدات متاحة</div>
                <div className="text-xs text-gray-400 mt-1">جاهزة للإيجار</div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-700">
              <div className="w-full bg-gray-700 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${occupancyRate}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* System Status */}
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
              <div className="text-3xl mb-2">{isApiConnected ? '✅' : '❌'}</div>
              <div className="text-sm text-gray-300">
                الخادم
                <br />
                <span className={isApiConnected ? 'text-green-400' : 'text-red-400'}>{isApiConnected ? 'يعمل' : 'غير متصل'}</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">{isDatabaseConnected ? '✅' : '⚠️'}</div>
              <div className="text-sm text-gray-300">
                قاعدة البيانات
                <br />
                <span className={isDatabaseConnected ? 'text-green-400' : 'text-yellow-400'}>{isDatabaseConnected ? 'متصلة' : 'غير متصلة'}</span>
              </div>
            </div>
          </div>
        </div>

        <footer className="text-center mt-12 text-gray-400">
          <p>جميع الحقوق محفوظة لشركة الملكية للاستشارات والخدمات القانونية</p>
        </footer>
      </div>
      </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}
