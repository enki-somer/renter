'use client';

import React, { useState } from 'react';
import { Users, Plus, Trash2, Briefcase, DollarSign, Pencil } from 'lucide-react';
import { WizardState, WizardEmployee } from '../../../types/wizard';
import WizardEmployeeModal from './WizardEmployeeModal';

const ROLE_LABELS: Record<string, string> = {
  cleaning: 'تنظيف',
  security: 'حراسة',
  maintenance: 'صيانة',
  guard: 'بواب',
  other: 'أخرى',
};

const ROLE_COLORS: Record<string, string> = {
  cleaning: 'bg-cyan-100 text-cyan-700',
  security: 'bg-orange-100 text-orange-700',
  maintenance: 'bg-yellow-100 text-yellow-700',
  guard: 'bg-purple-100 text-purple-700',
  other: 'bg-gray-100 text-gray-600',
};

interface EmployeesStepProps {
  state: WizardState;
  addWizardEmployee: (employee: WizardEmployee) => void;
  removeWizardEmployee: (index: number) => void;
  updateWizardEmployee: (index: number, employee: WizardEmployee) => void;
}

export default function EmployeesStep({
  state,
  addWizardEmployee,
  removeWizardEmployee,
  updateWizardEmployee,
}: EmployeesStepProps) {
  const [showModal, setShowModal] = useState(false);
  const [editingEmployeeIndex, setEditingEmployeeIndex] = useState<number | null>(null);

  const totalMonthlyCost = state.employees.reduce((sum, e) => sum + e.monthly_salary, 0);

  return (
    <div className="space-y-4" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="text-base font-bold text-gray-900">موظفو المبنى</h4>
            <p className="text-xs text-gray-500">أضف موظفين مرتبطين بهذا المبنى (اختياري)</p>
          </div>
        </div>
        <p className="text-xs text-blue-600 mt-2 bg-blue-50 rounded-lg p-2 border border-blue-100">
          سيتم احتساب رواتب الموظفين كمصاريف معتمدة تلقائياً وتُخصم من حصة الملاك عند دفعها.
        </p>
      </div>

      {/* Employees List */}
      {state.employees.length > 0 && (
        <div className="space-y-2">
          {/* Summary bar */}
          <div className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-2.5">
            <span className="text-sm text-gray-600">
              <span className="font-semibold text-gray-900">{state.employees.length}</span> موظف
            </span>
            <div className="flex items-center gap-1.5 text-sm">
              <DollarSign className="w-4 h-4 text-green-600" />
              <span className="font-semibold text-gray-900">{totalMonthlyCost.toLocaleString()}</span>
              <span className="text-gray-500">/ شهرياً</span>
            </div>
          </div>

          {state.employees.map((emp, index) => (
            <div
              key={index}
              className="flex items-center gap-3 bg-white rounded-xl border border-gray-200 px-4 py-3 shadow-sm"
            >
              {/* Avatar */}
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5 text-blue-600" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-gray-900">{emp.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_COLORS[emp.role] || ROLE_COLORS.other}`}>
                    {emp.role_ar || ROLE_LABELS[emp.role] || emp.role}
                  </span>
                </div>
                {emp.national_id && (
                  <p className="text-xs text-gray-500 mt-0.5">هوية: {emp.national_id}</p>
                )}
              </div>

              {/* Salary */}
              <div className="text-left shrink-0">
                <p className="text-sm font-bold text-green-600">{emp.monthly_salary.toLocaleString()}</p>
                <p className="text-xs text-gray-400">/ شهر</p>
              </div>

              <button
                onClick={() => { setEditingEmployeeIndex(index); setShowModal(true); }}
                className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors shrink-0"
                title="تعديل"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => removeWizardEmployee(index)}
                className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {state.employees.length === 0 && (
        <div className="text-center py-10 bg-gray-50/50 rounded-xl border-2 border-dashed border-gray-200">
          <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500 font-medium">لا يوجد موظفون بعد</p>
          <p className="text-xs text-gray-400 mt-1">يمكنك تخطي هذه الخطوة أو إضافة موظفين الآن</p>
        </div>
      )}

      {/* Add button */}
      <button
        onClick={() => { setEditingEmployeeIndex(null); setShowModal(true); }}
        className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-blue-300 rounded-xl text-blue-600 hover:bg-blue-50 hover:border-blue-400 transition-all duration-200 font-medium text-sm"
      >
        <Plus className="w-4 h-4" />
        إضافة موظف جديد
      </button>

      {showModal && (
        <WizardEmployeeModal
          onAdd={(emp) => {
            addWizardEmployee(emp);
            setShowModal(false);
            setEditingEmployeeIndex(null);
          }}
          onClose={() => { setShowModal(false); setEditingEmployeeIndex(null); }}
          initialEmployee={editingEmployeeIndex !== null ? state.employees[editingEmployeeIndex] : undefined}
          editIndex={editingEmployeeIndex ?? -1}
          onReplace={(index, employee) => {
            updateWizardEmployee(index, employee);
            setShowModal(false);
            setEditingEmployeeIndex(null);
          }}
        />
      )}
    </div>
  );
}
