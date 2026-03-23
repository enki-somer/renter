'use client';

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, Users, LogOut } from 'lucide-react';
import { collectorApi, buildingApi } from '../../lib/api';
import { Collector, Building } from '../../types';
import { Button } from '../../components/ui/button';
import AdminLayout from '../../components/layout/AdminLayout';
import { FullPageLoading } from '../../components/ui/UnifiedLoadingSystem';
import CollectorForm from '../../components/forms/CollectorForm';
import CollectorMasterList from '../../components/collectors/CollectorMasterList';
import CollectorDetailView from '../../components/collectors/CollectorDetailView';
import { type CollectorTabType } from '../../components/collectors/types';
import MobileCollectorList from '../../components/collectors/MobileCollectorList';
import MobileCollectorDetail from '../../components/collectors/MobileCollectorDetail';
import CollectorBottomNav from '../../components/collectors/CollectorBottomNav';
import ConfirmationDialog from '../../components/ui/confirmation-dialog';
import MonthYearSelector from '../../components/ui/MonthYearSelector';
import { toast } from 'sonner';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useAuth } from '../../hooks/useAuth';
import NotificationPanel from '../../components/fcm/NotificationPanel';

function CollectorsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const { logout, user } = useAuth();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCollector, setEditingCollector] = useState<Collector | null>(null);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [managingBuildings, setManagingBuildings] = useState<Collector | null>(null);
  const [selectedCollectorId, setSelectedCollectorId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [collectorToDelete, setCollectorToDelete] = useState<Collector | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'details'>('list');
  const [activeTab, setActiveTab] = useState<CollectorTabType>('overview');

  // Get current month/year for default filter
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  // Fetch collectors with month/year filter
  const { data: collectors = [], isLoading, error } = useQuery({
    queryKey: ['collectors', selectedMonth, selectedYear],
    queryFn: () => collectorApi.getAll(selectedMonth, selectedYear),
  });

  // Sync selected collector and tab from URL (?collector=id&tab=expenses)
  useEffect(() => {
    const collectorId = searchParams.get('collector');
    const tab = searchParams.get('tab');
    if (collectorId) {
      setSelectedCollectorId(collectorId);
      if (isMobile) setMobileView('details');
    }
    if (tab && ['overview', 'collections', 'expenses', 'buildings', 'activities', 'loans'].includes(tab)) {
      setActiveTab(tab as CollectorTabType);
    }
  }, [searchParams, isMobile]);

  // Update URL when tab changes (/collectors?collector=X&tab=expenses)
  const switchTab = useCallback((tab: CollectorTabType) => {
    setActiveTab(tab);
    const params = new URLSearchParams();
    if (selectedCollectorId) params.set('collector', selectedCollectorId);
    if (tab && tab !== 'overview') params.set('tab', tab);
    const qs = params.toString();
    router.replace(qs ? `/collectors?${qs}` : '/collectors', { scroll: false });
  }, [router, selectedCollectorId]);

  // Listen for navigation events from notifications
  useEffect(() => {
    const handleNavigateToExpenses = (event: CustomEvent) => {
      const { collectorId } = event.detail || {};
      
      if (collectorId) {
        setSelectedCollectorId(collectorId);
        if (isMobile) setMobileView('details');
      }
      setActiveTab('expenses');
      const params = new URLSearchParams();
      if (collectorId) params.set('collector', collectorId);
      params.set('tab', 'expenses');
      router.replace(`/collectors?${params.toString()}`, { scroll: false });
    };

    window.addEventListener('navigate-to-expenses', handleNavigateToExpenses as EventListener);

    return () => {
      window.removeEventListener('navigate-to-expenses', handleNavigateToExpenses as EventListener);
    };
  }, [isMobile, router]);

  // Fetch buildings for building assignment modal
  const { data: buildings = [] } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
  });

  // Get selected collector
  const selectedCollector = collectors.find((c) => c.id === selectedCollectorId) || null;

  const handleSelectCollector = (collectorId: string) => {
    setSelectedCollectorId(collectorId);
    if (isMobile) setMobileView('details');
    const params = new URLSearchParams();
    params.set('collector', collectorId);
    if (activeTab !== 'overview') params.set('tab', activeTab);
    router.replace(`/collectors?${params.toString()}`, { scroll: false });
  };

  const handleBackToList = () => {
    setMobileView('list');
  };

  const handleEdit = (collector: Collector, showPasswordFields = false) => {
    setEditingCollector(collector);
    setShowPasswordReset(showPasswordFields);
    setShowCreateForm(true);
  };

  const handleManageBuildings = (collector: Collector) => {
    setManagingBuildings(collector);
  };

  const handleAssignBuildings = async (buildingIds: string[]) => {
    if (!managingBuildings) return;

    try {
      await collectorApi.assignBuildings(managingBuildings.id, buildingIds);
      queryClient.invalidateQueries({ queryKey: ['collectors'] });
      toast.success('تم تحديث المباني المخصصة بنجاح');
      // Update local state to reflect changes immediately
      setManagingBuildings({
        ...managingBuildings,
        buildings: buildings.filter((b) => buildingIds.includes(b.id)),
      });
    } catch (error: any) {
      console.error('Error assigning buildings:', error);
      toast.error(error.response?.data?.message_ar || 'فشل في تحديث المباني');
    }
  };

  // Delete collector mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => collectorApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collectors'] });
      toast.success('تم حذف المحصل بنجاح');
      setCollectorToDelete(null);
      // Clear selection if deleted collector was selected
      if (selectedCollectorId === collectorToDelete?.id) {
        setSelectedCollectorId(null);
      }
    },
    onError: (error: any) => {
      console.error('Error deleting collector:', error);
      toast.error(error.response?.data?.message_ar || 'فشل في حذف المحصل');
    },
  });

  const handleDeleteClick = (collector: Collector) => {
    setCollectorToDelete(collector);
  };

  const handleConfirmDelete = () => {
    if (collectorToDelete) {
      deleteMutation.mutate(collectorToDelete.id);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('تم تسجيل الخروج بنجاح');
    } catch (error) {
      toast.error('فشل تسجيل الخروج');
    }
  };

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل المحصلين..." />;
  }

  if (error) {
    return <FullPageLoading text="جاري إعادة المحاولة..." />;
  }

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 min-h-screen ios-safe-area flex flex-col pb-20 md:pb-24" dir="rtl">
          {/* Top Header - Enhanced */}
          <div className="sticky top-0 z-30 bg-gradient-to-r from-gray-900/98 via-gray-800/98 to-gray-900/98 backdrop-blur-xl border-b border-gray-700/50 ios-safe-area shadow-xl">
            <div className="px-4 py-3.5">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <h1 className="text-xl font-bold text-white tracking-tight"> ادارة المحصلين</h1>
                </div>
                <div className="flex items-center gap-2">
                  <NotificationPanel user={user} />
                  <button
                    onClick={handleLogout}
                    className="h-11 w-11 flex items-center justify-center rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-200 hover:text-red-100 transition-all duration-300 hover:scale-110 active:scale-95 touch-target shadow-lg shadow-red-500/10"
                    title="تسجيル الخروج"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                  {/*<Button
                    onClick={() => setShowCreateForm(true)}
                    size="sm"
                    className="h-11 px-4 bg-primary hover:bg-primary/90 text-white touch-target transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg shadow-primary/20 font-semibold"
                  >
                    <Plus className="w-4 h-4 ml-1.5" />
                    <span className="text-sm">إضافة</span>
                  </Button>
                  */}
                </div>
              </div>
              {mobileView === 'list' && (
                <div className="flex items-center justify-end gap-2">
                  <MonthYearSelector
                    month={selectedMonth}
                    year={selectedYear}
                    onMonthChange={setSelectedMonth}
                    onYearChange={setSelectedYear}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden">
            {mobileView === 'list' ? (
              <MobileCollectorList
                collectors={collectors}
                selectedCollectorId={selectedCollectorId}
                onSelectCollector={handleSelectCollector}
                onDeleteCollector={handleDeleteClick}
                onEditCollector={handleEdit}
                onManageBuildings={handleManageBuildings}
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
                onAddClick={() => setShowCreateForm(true)}
              />
            ) : (
              <>
                <MobileCollectorDetail
                  collector={selectedCollector}
                  selectedMonth={selectedMonth}
                  selectedYear={selectedYear}
                  onMonthChange={setSelectedMonth}
                  onYearChange={setSelectedYear}
                  onBack={handleBackToList}
                  activeTab={activeTab}
                  onTabChange={switchTab}
                />
                {/* Bottom Navigation Bar - Collector Tabs */}
                <CollectorBottomNav activeTab={activeTab} onTabChange={switchTab} />
              </>
            )}
          </div>

        {/* Create/Edit Collector Modal */}
        {(showCreateForm || editingCollector) && (
          <CollectorForm
            collector={editingCollector || undefined}
            showPasswordFields={showPasswordReset}
            onClose={() => {
              setShowCreateForm(false);
              setEditingCollector(null);
              setShowPasswordReset(false);
            }}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ['collectors'] });
              setShowCreateForm(false);
              setEditingCollector(null);
              setShowPasswordReset(false);
            }}
          />
        )}

        {/* Manage Buildings Modal */}
        {managingBuildings && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-md bg-white rounded-lg shadow-xl">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    إدارة مباني {managingBuildings.name}
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setManagingBuildings(null)}
                    className="h-8 w-8 p-0"
                  >
                    <Plus className="h-4 w-4 rotate-45" />
                  </Button>
                </div>

                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {buildings.length === 0 ? (
                    <p className="text-gray-500 text-sm text-center py-4">لا توجد مباني متاحة</p>
                  ) : (
                    buildings.map((building) => {
                      const isAssigned = managingBuildings.buildings?.some(
                        (b) => b.id === building.id
                      );
                      return (
                        <label
                          key={building.id}
                          className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded cursor-pointer border border-gray-200"
                        >
                          <input
                            type="checkbox"
                            checked={isAssigned}
                            onChange={async () => {
                              const currentIds = managingBuildings.buildings?.map((b) => b.id) || [];
                              const newIds = isAssigned
                                ? currentIds.filter((id) => id !== building.id)
                                : [...currentIds, building.id];
                              await handleAssignBuildings(newIds);
                            }}
                            className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                          />
                          <span className="text-sm text-gray-700 flex-1">{building.name_ar}</span>
                        </label>
                      );
                    })
                  )}
                </div>

                <div className="mt-6 flex justify-end">
                  <Button variant="outline" onClick={() => setManagingBuildings(null)}>
                    إغلاق
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <ConfirmationDialog
          isOpen={!!collectorToDelete}
          onClose={() => setCollectorToDelete(null)}
          onConfirm={handleConfirmDelete}
          title="حذف المحصل"
          description={`هل أنت متأكد من حذف المحصل "${collectorToDelete?.name}" بشكل دائم؟ لا يمكن التراجع عن هذا الإجراء.`}
          confirmText="حذف"
          cancelText="إلغاء"
          variant="destructive"
          isLoading={deleteMutation.isPending}
        />
      </div>
    );
  }

  // Desktop Layout
  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 shadow-2xl border-b-4 border-primary">
          <div className="max-w-full mx-auto px-6 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center ml-4 shadow-lg">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">لوحة تحكم المحصلين</h1>
                  <p className="text-gray-300 mt-1 text-lg">
                    إدارة المحصلين والمباني المخصصة والأنشطة
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
              
                {/*<Button
                  onClick={() => setShowCreateForm(true)}
                  className="bg-primary hover:bg-primary/90 text-white"
                >
                  <Plus className="w-5 h-5 ml-2" />
                  إضافة محصل
                </Button>
                */}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content - Master-Detail Layout */}
        <div className="flex h-[calc(100vh-140px)] overflow-hidden">
          {/* Left Panel - Collector List */}
          <CollectorMasterList
            collectors={collectors}
            selectedCollectorId={selectedCollectorId}
            onSelectCollector={handleSelectCollector}
            onEditCollector={handleEdit}
            onDeleteCollector={handleDeleteClick}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
          />

          {/* Right Panel - Detail View */}
          <CollectorDetailView
            collector={selectedCollector}
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
            onMonthChange={setSelectedMonth}
            onYearChange={setSelectedYear}
            onEdit={handleEdit}
            onManageBuildings={handleManageBuildings}
            activeTab={activeTab}
            onTabChange={switchTab}
          />
        </div>

        {/* Create/Edit Collector Modal */}
        {(showCreateForm || editingCollector) && (
          <CollectorForm
            collector={editingCollector || undefined}
            showPasswordFields={showPasswordReset}
            onClose={() => {
              setShowCreateForm(false);
              setEditingCollector(null);
              setShowPasswordReset(false);
            }}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ['collectors'] });
              setShowCreateForm(false);
              setEditingCollector(null);
              setShowPasswordReset(false);
            }}
          />
        )}

        {/* Manage Buildings Modal */}
        {managingBuildings && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-md bg-white rounded-lg shadow-xl">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    إدارة مباني {managingBuildings.name}
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setManagingBuildings(null)}
                    className="h-8 w-8 p-0"
                  >
                    <Plus className="h-4 w-4 rotate-45" />
                  </Button>
                </div>

                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {buildings.length === 0 ? (
                    <p className="text-gray-500 text-sm text-center py-4">لا توجد مباني متاحة</p>
                  ) : (
                    buildings.map((building) => {
                      const isAssigned = managingBuildings.buildings?.some(
                        (b) => b.id === building.id
                      );
                      return (
                        <label
                          key={building.id}
                          className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded cursor-pointer border border-gray-200"
                        >
                          <input
                            type="checkbox"
                            checked={isAssigned}
                            onChange={async () => {
                              const currentIds = managingBuildings.buildings?.map((b) => b.id) || [];
                              const newIds = isAssigned
                                ? currentIds.filter((id) => id !== building.id)
                                : [...currentIds, building.id];
                              await handleAssignBuildings(newIds);
                            }}
                            className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                          />
                          <span className="text-sm text-gray-700 flex-1">{building.name_ar}</span>
                        </label>
                      );
                    })
                  )}
                </div>

                <div className="mt-6 flex justify-end">
                  <Button variant="outline" onClick={() => setManagingBuildings(null)}>
                    إغلاق
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <ConfirmationDialog
          isOpen={!!collectorToDelete}
          onClose={() => setCollectorToDelete(null)}
          onConfirm={handleConfirmDelete}
          title="حذف المحصل"
          description={`هل أنت متأكد من حذف المحصل "${collectorToDelete?.name}" بشكل دائم؟ لا يمكن التراجع عن هذا الإجراء.`}
          confirmText="حذف"
          cancelText="إلغاء"
          variant="destructive"
          isLoading={deleteMutation.isPending}
        />
      </div>
    </AdminLayout>
  );
}

export default function CollectorsPage() {
  return (
    <Suspense fallback={<FullPageLoading text="جاري تحميل المحصلين..." />}>
      <CollectorsPageContent />
    </Suspense>
  );
}
