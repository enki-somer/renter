'use client';

import { useState, useRef, useCallback } from 'react';
import { X, User, Briefcase, DollarSign, Paperclip, Upload, Trash2, Building2, Phone } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { WizardEmployee, EmployeeRole, OwnerDocument } from '../../../types/wizard';

const formatSalary = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  return parseInt(digits, 10).toLocaleString('en-US');
};

const parseSalary = (s: string): number => {
  const digits = (s ?? '').replace(/\D/g, '');
  return digits ? parseInt(digits, 10) : 0;
};

const ROLE_OPTIONS: { value: EmployeeRole; label: string; labelAr: string }[] = [
  { value: 'cleaning', label: 'Cleaning', labelAr: 'تنظيف' },
  { value: 'security', label: 'Security', labelAr: 'حراسة' },
  { value: 'maintenance', label: 'Maintenance', labelAr: 'صيانة' },
  { value: 'guard', label: 'Guard', labelAr: 'بواب' },
  { value: 'other', label: 'Other', labelAr: 'أخرى' },
];

interface WizardEmployeeModalProps {
  onAdd: (employee: WizardEmployee) => void;
  onClose: () => void;
  /** Edit mode: prefilled data and update callback */
  initialData?: {
    name: string;
    name_ar?: string;
    national_id?: string;
    phone?: string;
    role: string;
    documents?: OwnerDocument[];
    assignments?: Array<{ building_id: string; building_name_ar?: string; monthly_salary: number }>;
  };
  employeeId?: string;
  onUpdate?: (id: string, data: {
    name: string;
    name_ar?: string;
    national_id?: string;
    phone?: string;
    role: string;
    role_ar?: string;
    documents?: OwnerDocument[];
    assignmentUpdates?: Array<{ buildingId: string; monthly_salary: number }>;
  }) => void;
  /** Wizard edit: replace employee in wizard state */
  initialEmployee?: WizardEmployee;
  editIndex?: number;
  onReplace?: (index: number, employee: WizardEmployee) => void;
}

export default function WizardEmployeeModal({ onAdd, onClose, initialData, employeeId, onUpdate, initialEmployee, editIndex = -1, onReplace }: WizardEmployeeModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isApiEditMode = !!(employeeId && initialData && onUpdate);
  const isWizardEditMode = editIndex >= 0 && !!initialEmployee && !!onReplace;
  const isEditMode = isApiEditMode || isWizardEditMode;

  const initFromEmployee = () => {
    if (initialEmployee) {
      return {
        name: initialEmployee.name ?? '',
        national_id: initialEmployee.national_id ?? '',
        phone: initialEmployee.phone ?? '',
        role: (initialEmployee.role as EmployeeRole) ?? 'cleaning',
        monthly_salary: String(initialEmployee.monthly_salary ?? ''),
      };
    }
    return {
      name: initialData?.name ?? '',
      national_id: initialData?.national_id ?? '',
      phone: initialData?.phone ?? '',
      role: (initialData?.role as EmployeeRole) ?? 'cleaning',
      monthly_salary: '',
    };
  };

  const [formData, setFormData] = useState(initFromEmployee);
  const [documents, setDocuments] = useState<OwnerDocument[]>(
    (initialEmployee?.documents ?? initialData?.documents) ?? []
  );
  const [assignmentSalaries, setAssignmentSalaries] = useState<Record<string, string>>(
    () => (initialData?.assignments ?? []).reduce((acc, a) => {
      const val = a.monthly_salary;
      acc[a.building_id] = (val != null && !isNaN(Number(val)) && Number(val) >= 0)
        ? String(Math.floor(Number(val)))
        : '';
      return acc;
    }, {} as Record<string, string>)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedRole = ROLE_OPTIONS.find(r => r.value === formData.role);

  const handleDocumentFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      if (file.size > 10 * 1024 * 1024) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target?.result as string;
        setDocuments(prev => [...prev, { name: file.name, data, mime_type: file.type }]);
      };
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const removeDocument = (idx: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== idx));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'الاسم مطلوب';
    if (!formData.role) newErrors.role = 'الوظيفة مطلوبة';
    if (!isEditMode || isWizardEditMode) {
      const salary = parseSalary(formData.monthly_salary);
      if (!formData.monthly_salary || salary <= 0) {
        newErrors.monthly_salary = 'الراتب الشهري يجب أن يكون أكبر من صفر';
      }
    }
    if (isApiEditMode && initialData?.assignments?.length) {
      for (const a of initialData.assignments) {
        const val = assignmentSalaries[a.building_id];
        const num = parseSalary(val ?? '');
        if (val === undefined || val === '' || num <= 0) {
          newErrors[`salary_${a.building_id}`] = 'الراتب يجب أن يكون أكبر من صفر';
        }
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    if (isWizardEditMode && onReplace) {
      onReplace(editIndex, {
        name: formData.name.trim(),
        name_ar: initialEmployee?.name_ar,
        national_id: formData.national_id.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        documents,
        role: formData.role,
        role_ar: selectedRole?.labelAr,
        monthly_salary: parseSalary(formData.monthly_salary),
      });
      onClose();
      return;
    }
    if (isApiEditMode && employeeId && onUpdate) {
      const assignmentUpdates = (initialData?.assignments ?? [])
        .map(a => {
          const val = assignmentSalaries[a.building_id];
          const num = parseSalary(val ?? '');
          if (val !== undefined && val !== '' && num > 0) {
            return { buildingId: a.building_id, monthly_salary: num };
          }
          return null;
        })
        .filter((u): u is { buildingId: string; monthly_salary: number } => u !== null);
      onUpdate(employeeId, {
        name: formData.name.trim(),
        national_id: formData.national_id.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        documents,
        role: formData.role,
        role_ar: selectedRole?.labelAr,
        assignmentUpdates: assignmentUpdates.length > 0 ? assignmentUpdates : undefined,
      });
    } else {
      onAdd({
        name: formData.name.trim(),
        national_id: formData.national_id.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        documents,
        role: formData.role,
        role_ar: selectedRole?.labelAr,
        monthly_salary: parseSalary(formData.monthly_salary),
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" dir="rtl">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <User className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">{isEditMode ? 'تعديل ' : 'إضافة موظف'}</h3>
              <p className="text-xs text-gray-500">{isEditMode ? 'تعديل بيانات الموظف' : 'أدخل بيانات الموظف'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <div className="p-5 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              الاسم الكامل <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={formData.name}
                onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="اسم الموظف"
                className={`pr-9 text-right ${errors.name ? 'border-red-400' : ''}`}
              />
            </div>
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* National ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهوية</label>
            <Input
              value={formData.national_id}
              onChange={e => setFormData(prev => ({ ...prev, national_id: e.target.value }))}
              placeholder="رقم الهوية الوطنية (اختياري)"
              className="text-right"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
            <div className="relative">
              <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={formData.phone}
                onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="رقم الهاتف (اختياري)"
                className="pr-9 text-right"
                dir="ltr"
              />
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              نوع الوظيفة <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Briefcase className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500 pointer-events-none z-10" />
              <Select value={formData.role} onValueChange={v => setFormData(prev => ({ ...prev, role: v as EmployeeRole }))}>
                <SelectTrigger
                  className={`w-full pr-9 pl-3 py-2.5 h-auto rounded-lg text-sm text-right bg-white text-stone-900 border-stone-300
                    focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                    hover:bg-stone-50 hover:border-stone-400
                    ${errors.role ? 'border-red-400' : ''}`}
                >
                  <SelectValue placeholder="اختر نوع الوظيفة" />
                </SelectTrigger>
              <SelectContent className="bg-white border-stone-200 text-stone-900" dir="rtl">
                {ROLE_OPTIONS.map(opt => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-right cursor-pointer text-stone-900 hover:bg-stone-100 focus:bg-blue-50 focus:text-blue-900 data-[state=checked]:bg-blue-50 data-[state=checked]:text-blue-900 data-[state=checked]:font-medium"
                  >
                    {opt.labelAr}
                  </SelectItem>
                ))}
              </SelectContent>
              </Select>
            </div>
            {errors.role && <p className="text-xs text-red-500 mt-1">{errors.role}</p>}
          </div>

          {/* Monthly Salary - add/wizard edit: single field; API edit: per-assignment */}
          {(!isEditMode || isWizardEditMode) ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                الراتب الشهري <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <DollarSign className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  inputMode="numeric"
                  value={formatSalary(formData.monthly_salary)}
                  onChange={e => setFormData(prev => ({ ...prev, monthly_salary: e.target.value.replace(/\D/g, '') }))}
                  onWheel={e => (e.target as HTMLInputElement).blur()}
                  placeholder="0"
                  className={`pr-9 text-right ${errors.monthly_salary ? 'border-red-400' : ''}`}
                />
              </div>
              {errors.monthly_salary && <p className="text-xs text-red-500 mt-1">{errors.monthly_salary}</p>}
            </div>
          ) : initialData?.assignments && initialData.assignments.length > 0 ? (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">الراتب الشهري لكل مبنى</label>
              {initialData.assignments.map(a => (
                <div key={a.building_id} className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <Building2 className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span className="text-xs text-gray-600 truncate">{a.building_name_ar || a.building_id}</span>
                  </div>
                  <div className="relative w-32 shrink-0">
                    <DollarSign className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={formatSalary(assignmentSalaries[a.building_id] ?? '')}
                      onChange={e => setAssignmentSalaries(prev => ({ ...prev, [a.building_id]: e.target.value.replace(/\D/g, '') }))}
                      onWheel={e => (e.target as HTMLInputElement).blur()}
                      placeholder="0"
                      className={`pr-8 text-right text-sm ${errors[`salary_${a.building_id}`] ? 'border-red-400' : ''}`}
                    />
                  </div>
                </div>
              ))}
              {Object.entries(errors).filter(([k]) => k.startsWith('salary_')).map(([k, v]) => (
                <p key={k} className="text-xs text-red-500">{v}</p>
              ))}
            </div>
          ) : null}

          {/* Documents */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">المستندات</label>
            <div
              className="border-2 border-dashed border-gray-200 rounded-lg p-3 cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-colors"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('border-blue-400', 'bg-blue-50/50'); }}
              onDragLeave={e => { e.currentTarget.classList.remove('border-blue-400', 'bg-blue-50/50'); }}
              onDrop={e => { e.preventDefault(); handleDocumentFiles(e.dataTransfer.files); e.currentTarget.classList.remove('border-blue-400', 'bg-blue-50/50'); }}
            >
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <Upload className="w-6 h-6" />
                <p className="text-xs">اسحب وأفلت أو انقر لرفع المستندات</p>
                <p className="text-xs text-gray-300">PDF، JPG، PNG — بحد أقصى 10 ميغا لكل ملف</p>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              multiple
              className="hidden"
              onChange={e => handleDocumentFiles(e.target.files)}
            />
            {documents.length > 0 && (
              <div className="mt-2 space-y-1">
                {documents.map((doc, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Paperclip className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="text-xs text-gray-600 truncate">{doc.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDocument(idx)}
                      className="p-1 hover:bg-red-100 rounded text-red-400 hover:text-red-600 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-5 border-t border-gray-100">
          <Button onClick={handleSubmit} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
            {isEditMode ? 'حفظ التعديلات' : 'إضافة الموظف'}
          </Button>
          <Button variant="outline" onClick={onClose} className="flex-1">
            إلغاء
          </Button>
        </div>
      </div>
    </div>
  );
}
