'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { collectorApi } from '@/lib/api';
import { Button } from '../ui/button';
import { 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  Image as ImageIcon,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  XCircle,
  Calendar,
  Building2,
  User,
  Phone
} from 'lucide-react';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import ImageViewer from '../ui/ImageViewer';

interface Complaint {
  id: string;
  tenant_name: string;
  tenant_phone: string;
  building_name: string;
  unit_number: string;
  unit_display_name: string;
  description_ar: string | null;
  image_url: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  created_at: string;
}

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

const getStatusBadge = (status: string) => {
  const statusMap = {
    pending: { label: 'قيد المراجعة', color: 'bg-amber-50/50 text-amber-800 border-amber-200/60', icon: Clock },
    in_progress: { label: 'قيد المعالجة', color: 'bg-blue-50/50 text-blue-800 border-blue-200/60', icon: Clock },
    resolved: { label: 'تم الموافقة', color: 'bg-emerald-50/50 text-emerald-800 border-emerald-200/60', icon: CheckCircle },
    closed: { label: 'تم الرفض', color: 'bg-slate-50/50 text-slate-700 border-slate-200/60', icon: XCircle },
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

export default function TenantsPortalTab() {
  const queryClient = useQueryClient();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [expandedComplaints, setExpandedComplaints] = useState<Set<string>>(new Set());
  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const [actedComplaints, setActedComplaints] = useState<Set<string>>(new Set());

  const { data: complaints = [], isLoading, error } = useQuery<Complaint[]>({
    queryKey: ['collector', 'complaints'],
    queryFn: async () => {
      try {
        const result = await collectorApi.getComplaints();
        return result as Complaint[];
      } catch (err: any) {
        console.error('Error in queryFn:', err);
        toast.error(err?.response?.data?.message_ar || err.message || 'فشل في تحميل الشكاوى');
        throw err;
      }
    },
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

  // Check if complaint has been acted upon
  const hasBeenActedUpon = (complaint: Complaint) => {
    return actedComplaints.has(complaint.id) || 
           complaint.status === 'resolved' || 
           complaint.status === 'closed';
  };

  // Check if complaint is minimized
  const isMinimized = (complaint: Complaint) => {
    return hasBeenActedUpon(complaint) && !expandedComplaints.has(complaint.id);
  };

  const approveMutation = useMutation({
    mutationFn: (id: string) => collectorApi.updateComplaintStatus(id, 'resolved'),
    onSuccess: (_, id) => {
      setActedComplaints(prev => new Set(prev).add(id));
      queryClient.invalidateQueries({ queryKey: ['collector', 'complaints'] });
      toast.success('تم الموافقة على الشكوى بنجاح');
    },
    onError: (error: any) => {
      toast.error(error.message || 'فشل في الموافقة على الشكوى');
    },
  });

  const dismissMutation = useMutation({
    mutationFn: (id: string) => collectorApi.updateComplaintStatus(id, 'closed'),
    onSuccess: (_, id) => {
      setActedComplaints(prev => new Set(prev).add(id));
      queryClient.invalidateQueries({ queryKey: ['collector', 'complaints'] });
      toast.success('تم رفض الشكوى بنجاح');
    },
    onError: (error: any) => {
      toast.error(error.message || 'فشل في رفض الشكوى');
    },
  });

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

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <MessageSquare className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-bold">بوابة المستأجرين - الشكاوى</h2>
        </div>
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
      </div>

      {isLoading ? (
        <div className="text-center py-8">جاري التحميل...</div>
      ) : error ? (
        <div className="text-center py-8">
          <div className="text-red-500 mb-2">فشل في تحميل الشكاوى</div>
          <div className="text-sm text-gray-500">{error instanceof Error ? error.message : 'حدث خطأ غير متوقع'}</div>
        </div>
      ) : currentMonthComplaints.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium">لا توجد شكاوى</p>
          <p className="text-sm mt-2">لا توجد شكاوى في {['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][selectedMonth - 1]} {selectedYear}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Month Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-slate-50/50 rounded-xl border border-slate-200/60">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][selectedMonth - 1]} {selectedYear}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {currentMonthComplaints.length} شكوى
              </p>
            </div>
          </div>

          {/* Complaints List */}
          {currentMonthComplaints.map((complaint: Complaint) => {
            const statusBadge = getStatusBadge(complaint.status);
            const StatusIcon = statusBadge.icon;
            const actedUpon = hasBeenActedUpon(complaint);
            const minimized = isMinimized(complaint);
            
            return (
              <div 
                key={complaint.id} 
                className={`group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300/80 transition-all duration-200 ${
                  actedUpon ? 'opacity-70' : ''
                }`}
              >
                <div className="p-6">
                  {/* Header Section */}
                  <div className="flex items-start justify-between gap-4 mb-5">
                    {/* Left: Tenant Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0 group-hover:bg-slate-200/80 transition-colors">
                          <User className="w-5 h-5 text-slate-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-base text-slate-900 mb-1 truncate">
                            {complaint.tenant_name}
                          </h3>
                          {complaint.tenant_phone && (
                            <div className="flex items-center gap-1.5 text-sm text-slate-500">
                              <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                              <span className="truncate">{complaint.tenant_phone}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Building & Unit */}
                      <div className="flex items-center gap-2 text-sm text-slate-600 mb-2">
                        <Building2 className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="truncate">
                          <span className="font-medium">{complaint.building_name}</span>
                          <span className="mx-1.5 text-slate-300">•</span>
                          <span>{complaint.unit_display_name || complaint.unit_number}</span>
                        </span>
                      </div>
                      
                      {/* Date */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formatDate(complaint.created_at)}</span>
                      </div>
                    </div>
                    
                    {/* Right: Status Badge */}
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${statusBadge.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusBadge.label}
                      </span>
                      {actedUpon && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleExpand(complaint.id)}
                          className="h-7 w-7 p-0 hover:bg-slate-100 rounded-md"
                        >
                          {minimized ? (
                            <ChevronDown className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronUp className="w-3.5 h-3.5" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Content Section */}
                  {minimized ? (
                    <div className="text-sm text-slate-400 italic text-center py-2">
                      تم اتخاذ إجراء على هذه الشكوى
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Description */}
                      {complaint.description_ar && (
                        <div className="pt-4 border-t border-slate-100">
                          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {complaint.description_ar}
                          </p>
                        </div>
                      )}
                      
                      {/* Image Button */}
                      {complaint.image_url && (
                        <div>
                          <button
                            onClick={() => handleImageClick(complaint.image_url)}
                            className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
                          >
                            <ImageIcon className="w-4 h-4" />
                            <span>عرض الصورة</span>
                          </button>
                        </div>
                      )}
                      
                      {/* Action Buttons */}
                      {!actedUpon && (
                        <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                          <Button
                            size="sm"
                            onClick={() => approveMutation.mutate(complaint.id)}
                            disabled={approveMutation.isPending || dismissMutation.isPending}
                            className="flex-1 h-9 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors shadow-sm hover:shadow"
                          >
                            <Check className="w-4 h-4 ml-1.5" />
                            موافقة
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => dismissMutation.mutate(complaint.id)}
                            disabled={approveMutation.isPending || dismissMutation.isPending}
                            className="flex-1 h-9 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors"
                          >
                            <X className="w-4 h-4 ml-1.5" />
                            رفض
                          </Button>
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
