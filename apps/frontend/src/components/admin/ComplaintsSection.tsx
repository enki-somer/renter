'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import { Button } from '../ui/button';
import { 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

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

export default function ComplaintsSection() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const queryClient = useQueryClient();

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ['admin', 'complaints', statusFilter],
    queryFn: () => adminApi.getComplaints(statusFilter === 'all' ? undefined : statusFilter),
  });

  const resolveMutation = useMutation({
    mutationFn: (id: string) => adminApi.resolveComplaint(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'complaints'] });
      toast.success('تم حل الشكوى بنجاح');
    },
    onError: (error: any) => {
      toast.error(error.message || 'فشل في حل الشكوى');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      adminApi.updateComplaintStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'complaints'] });
      toast.success('تم تحديث حالة الشكوى بنجاح');
    },
    onError: (error: any) => {
      toast.error(error.message || 'فشل في تحديث حالة الشكوى');
    },
  });

  const filteredComplaints = complaints;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MessageSquare className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-bold">الشكاوى</h2>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="فلترة حسب الحالة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الحالات</SelectItem>
            <SelectItem value="pending">قيد المراجعة</SelectItem>
            <SelectItem value="in_progress">قيد المعالجة</SelectItem>
            <SelectItem value="resolved">تم الحل</SelectItem>
            <SelectItem value="closed">مغلق</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="text-center py-8">جاري التحميل...</div>
      ) : filteredComplaints.length === 0 ? (
        <div className="text-center py-8 text-gray-500">لا توجد شكاوى</div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">التاريخ</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">المستأجر</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">المبنى / الوحدة</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الوصف</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الصورة</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الحالة</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredComplaints.map((complaint: Complaint) => {
                const statusBadge = getStatusBadge(complaint.status);
                const StatusIcon = statusBadge.icon;
                
                return (
                  <tr key={complaint.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 text-sm text-gray-600">
                      {formatDate(complaint.created_at)}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <div>
                        <div className="font-medium text-gray-900">{complaint.tenant_name}</div>
                        {complaint.tenant_phone && (
                          <div className="text-xs text-gray-500">{complaint.tenant_phone}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600">
                      <div>{complaint.building_name || '-'}</div>
                      <div className="text-xs text-gray-500">
                        {complaint.unit_display_name || complaint.unit_number || '-'}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900 max-w-xs">
                      <div className="truncate">
                        {complaint.description_ar || 'بدون وصف'}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {complaint.image_url ? (
                        <a
                          href={getImageUrl(complaint.image_url) || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-primary hover:text-primary/80"
                        >
                          <ImageIcon className="w-4 h-4" />
                          <span className="text-sm">عرض</span>
                        </a>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${statusBadge.color}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {statusBadge.label}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        {complaint.status !== 'resolved' && (
                          <Button
                            size="sm"
                            onClick={() => resolveMutation.mutate(complaint.id)}
                            disabled={resolveMutation.isPending}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 ml-1" />
                            حل
                          </Button>
                        )}
                        <Select
                          value={complaint.status}
                          onValueChange={(value) => 
                            updateStatusMutation.mutate({ id: complaint.id, status: value })
                          }
                        >
                          <SelectTrigger className="w-[140px] h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">قيد المراجعة</SelectItem>
                            <SelectItem value="in_progress">قيد المعالجة</SelectItem>
                            <SelectItem value="resolved">تم الحل</SelectItem>
                            <SelectItem value="closed">مغلق</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}




