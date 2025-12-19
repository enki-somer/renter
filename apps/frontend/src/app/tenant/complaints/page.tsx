'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tenantApi } from '@/lib/api';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';
import ComplaintUploadModal from '@/components/tenant/ComplaintUploadModal';
import { Button } from '@/components/ui/button';
import { 
  MessageSquare, 
  Plus, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Image as ImageIcon,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ImageViewer from '@/components/ui/ImageViewer';

interface Complaint {
  id: string;
  description_ar: string | null;
  image_url: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  created_at: string;
  updated_at: string;
}

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

const getStatusBadge = (status: string) => {
  const statusMap = {
    pending: { label: 'قيد المراجعة', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
    in_progress: { label: 'قيد المعالجة', color: 'bg-blue-100 text-blue-700', icon: Clock },
    resolved: { label: 'تم الحل', color: 'bg-green-100 text-green-700', icon: CheckCircle },
    closed: { label: 'مغلق', color: 'bg-gray-100 text-gray-700', icon: CheckCircle },
  };
  return statusMap[status as keyof typeof statusMap] || statusMap.pending;
};

const getImageUrl = (imageUrl: string | null): string | null => {
  if (!imageUrl) return null;
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  if (imageUrl.startsWith('/uploads/complaints')) {
    return imageUrl.replace('/uploads/complaints', '/api/uploads/complaints');
  }
  return imageUrl;
};

export default function TenantComplaintsPage() {
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const queryClient = useQueryClient();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [expandedComplaints, setExpandedComplaints] = useState<Set<string>>(new Set());
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  const { data: complaints = [], isLoading, error } = useQuery({
    queryKey: ['tenant', 'complaints'],
    queryFn: tenantApi.getComplaints,
  });

  // Group complaints by month
  const complaintsByMonth = useMemo(() => {
    const grouped: { [key: string]: Complaint[] } = {};
    complaints.forEach((complaint: Complaint) => {
      const date = new Date(complaint.created_at);
      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(complaint);
    });
    return grouped;
  }, [complaints]);

  // Get available months/years
  const availableMonths = useMemo(() => {
    const months = Object.keys(complaintsByMonth).map(key => {
      const [year, month] = key.split('-').map(Number);
      return { year, month, key };
    }).sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return b.month - a.month;
    });
    return months;
  }, [complaintsByMonth]);

  // Filter complaints for selected month
  const currentMonthKey = `${selectedYear}-${selectedMonth}`;
  const currentMonthComplaints = complaintsByMonth[currentMonthKey] || [];

  // Check if complaint is resolved/closed (should be minimized)
  const isResolvedOrClosed = (complaint: Complaint) => {
    return complaint.status === 'resolved' || complaint.status === 'closed';
  };

  // Check if complaint is minimized
  const isMinimized = (complaint: Complaint) => {
    return isResolvedOrClosed(complaint) && !expandedComplaints.has(complaint.id);
  };

  const toggleExpand = (complaintId: string) => {
    setExpandedComplaints(prev => {
      const newSet = new Set(prev);
      if (newSet.has(complaintId)) {
        newSet.delete(complaintId);
      } else {
        newSet.add(complaintId);
      }
      return newSet;
    });
  };

  const handleImageClick = (imageUrl: string | null) => {
    if (imageUrl) {
      setViewingImage(getImageUrl(imageUrl));
    }
  };

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل الشكاوى..." />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">فشل في تحميل الشكاوى</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header with Add Button */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">الشكاوى</h1>
            <p className="text-sm text-gray-500">عرض ومتابعة جميع شكاويك</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Month/Year Selector */}
          {complaints.length > 0 && (
            <div className="flex items-center gap-2">
              <Select 
                value={selectedMonth.toString()} 
                onValueChange={(val) => setSelectedMonth(Number(val))}
              >
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                    <SelectItem key={month} value={month.toString()}>
                      {['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][month - 1]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select 
                value={selectedYear.toString()} 
                onValueChange={(val) => setSelectedYear(Number(val))}
              >
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i).map(year => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <Button
            onClick={() => setShowComplaintModal(true)}
            className="bg-primary hover:bg-primary/90 text-white"
          >
            <Plus className="w-4 h-4 ml-2" />
            شكوى جديدة
          </Button>
        </div>
      </div>

      {/* Complaints List */}
      {complaints.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 md:p-12 text-center shadow-sm border border-gray-200">
          <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">لا توجد شكاوى</h3>
          <p className="text-gray-500 mb-6">لم تقم برفع أي شكاوى بعد</p>
          <Button
            onClick={() => setShowComplaintModal(true)}
            className="bg-primary hover:bg-primary/90 text-white"
          >
            <Plus className="w-4 h-4 ml-2" />
            رفع شكوى جديدة
          </Button>
        </div>
      ) : currentMonthComplaints.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 md:p-12 text-center shadow-sm border border-gray-200">
          <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">لا توجد شكاوى</h3>
          <p className="text-gray-500">
            لا توجد شكاوى في {['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][selectedMonth - 1]} {selectedYear}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Month Header */}
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              {['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][selectedMonth - 1]} {selectedYear}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {currentMonthComplaints.length} شكوى
            </p>
          </div>

          {/* Complaints Cards */}
          {currentMonthComplaints.map((complaint: Complaint) => {
            const statusBadge = getStatusBadge(complaint.status);
            const StatusIcon = statusBadge.icon;
            const resolvedOrClosed = isResolvedOrClosed(complaint);
            const minimized = isMinimized(complaint);
            
            return (
              <div 
                key={complaint.id} 
                className={`bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden transition-all ${
                  resolvedOrClosed ? 'opacity-75' : ''
                }`}
              >
                <div className="p-4 md:p-6">
                  {/* Header - Always Visible */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="text-sm text-gray-600">
                          {formatDate(complaint.created_at)}
                        </div>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${statusBadge.color}`}>
                          <StatusIcon className="w-3.5 h-3.5" />
                          {statusBadge.label}
                        </span>
                      </div>
                      {minimized && (
                        <p className="text-sm text-gray-500 italic">
                          تم حل هذه الشكوى
                        </p>
                      )}
                    </div>
                    {resolvedOrClosed && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleExpand(complaint.id)}
                        className="h-8 w-8 p-0"
                      >
                        {minimized ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronUp className="w-4 h-4" />
                        )}
                      </Button>
                    )}
                  </div>

                  {/* Full View - Hidden if minimized */}
                  {!minimized && (
                    <div className="space-y-3">
                      {complaint.description_ar && (
                        <div className="text-sm text-gray-900">
                          <p className="font-medium mb-1">الوصف:</p>
                          <p className="text-gray-700 leading-relaxed">{complaint.description_ar}</p>
                        </div>
                      )}
                      
                      {complaint.image_url && (
                        <div>
                          <p className="text-sm font-medium text-gray-900 mb-2">الصورة:</p>
                          <button
                            onClick={() => handleImageClick(complaint.image_url)}
                            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
                          >
                            <ImageIcon className="w-4 h-4" />
                            <span className="text-sm">عرض الصورة</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Complaint Upload Modal */}
      {showComplaintModal && (
        <ComplaintUploadModal
          onClose={() => setShowComplaintModal(false)}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['tenant', 'complaints'] });
            toast.success('تم رفع الشكوى بنجاح');
          }}
        />
      )}

      {/* Image Viewer Modal */}
      {viewingImage && (
        <ImageViewer
          imageUrl={viewingImage}
          alt="Complaint image"
          onClose={() => setViewingImage(null)}
        />
      )}
    </div>
  );
}
