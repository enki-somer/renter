'use client';

import React from 'react';
import { X, ChevronLeft, ChevronRight, Save, CheckCircle } from 'lucide-react';
import { useBuildingWizard, type BuildingWizardInitialData, type BuildingEditData } from '../../hooks/useBuildingWizard';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import WizardProgress from './wizard/WizardProgress';
import WizardNavigation from '../../components/building/wizard/WizardNavigation';
import BuildingInfoStep from '../../components/building/wizard/BuildingInfoStep';
import EmployeesStep from '../../components/building/wizard/EmployeesStep';
import FloorConfigurationStep from '../../components/building/wizard/FloorConfigurationStep';
import UnitConfigurationStep from '../../components/building/wizard/UnitConfigurationStep';
import BuildingReviewStep from '../../components/building/wizard/BuildingReviewStep';
import ConfirmationDialog from '../ui/confirmation-dialog';
import { useConfirm } from '../../hooks/useConfirm';

interface BuildingCreationWizardProps {
  onClose: () => void;
  onSuccess?: () => void;
  initialData?: BuildingWizardInitialData;
  onSubmitEdit?: (data: BuildingEditData) => Promise<void>;
}

const stepTitles = [
  'معلومات المبنى',
  'الموظفون',
  'تكوين الطوابق',
  'تكوين الوحدات',
  'مراجعة وإرسال'
];

const stepDescriptions = [
  'أدخل المعلومات الأساسية للمبنى',
  'أضف موظفي المبنى ورواتبهم',
  'قم بتكوين الطوابق وعدد الوحدات',
  'قم بتكوين الوحدات وأنماط الترقيم',
  'راجع البيانات وأرسل المبنى'
];

export default function BuildingCreationWizard({ onClose, onSuccess, initialData, onSubmitEdit }: BuildingCreationWizardProps) {
  const wizard = useBuildingWizard(initialData, onSubmitEdit);
  const isEditMode = !!initialData;
  const confirm = useConfirm();

  const handleSubmit = async () => {
    try {
      await wizard.submitBuilding();
      onSuccess?.();
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  const renderStep = () => {
    switch (wizard.state.currentStep) {
      case 1:
        return (
          <BuildingInfoStep
            state={wizard.state}
            updateBuilding={wizard.updateBuilding}
            setErrors={wizard.setErrors}
            addWizardOwner={wizard.addWizardOwner}
            removeWizardOwner={wizard.removeWizardOwner}
            updateWizardOwner={wizard.updateWizardOwner}
            toggleOwnerVisibility={wizard.toggleOwnerVisibility}
            addWizardCollector={wizard.addWizardCollector}
            removeWizardCollector={wizard.removeWizardCollector}
            updateWizardCollector={wizard.updateWizardCollector}
          />
        );
      case 2:
        return (
          <EmployeesStep
            state={wizard.state}
            addWizardEmployee={wizard.addWizardEmployee}
            removeWizardEmployee={wizard.removeWizardEmployee}
            updateWizardEmployee={wizard.updateWizardEmployee}
          />
        );
      case 3:
        return (
          <FloorConfigurationStep
            state={wizard.state}
            updateFloors={wizard.updateFloors}
            updateFloor={wizard.updateFloor}
            addFloor={wizard.addFloor}
            toggleSpecialFloor={wizard.toggleSpecialFloor}
            removeFloor={wizard.removeFloor}
            applyBulkAction={wizard.applyBulkAction}
            validateStep={wizard.validateStep}
            setErrors={wizard.setErrors}
          />
        );
      case 4:
        return (
          <UnitConfigurationStep
            state={wizard.state}
            updateFloor={wizard.updateFloor}
            addUnit={wizard.addUnit}
            removeUnit={wizard.removeUnit}
            updateUnit={wizard.updateUnit}
            generateUnitNumbers={wizard.generateUnitNumbers}
            validateStep={wizard.validateStep}
            setErrors={wizard.setErrors}
          />
        );
      case 5:
        return (
          <BuildingReviewStep
            state={wizard.state}
            validateStep={wizard.validateStep}
            submitBuilding={handleSubmit}
            isLoading={wizard.isLoading}
            error={wizard.error}
          />
        );
      default:
        return null;
    }
  };

  const handleClose = async () => {
    const confirmed = await confirm.confirm({
      title: isEditMode ? 'تأكيد إغلاق التعديل' : 'تأكيد إغلاق المعالج',
      description: isEditMode
        ? 'هل أنت متأكد من إغلاق معالج تعديل المبنى؟ سيتم فقدان جميع التغييرات غير المحفوظة.'
        : 'هل أنت متأكد من إغلاق معالج إنشاء المبنى؟ سيتم فقدان جميع البيانات غير المحفوظة.',
      confirmText: 'إغلاق',
      cancelText: 'الاستمرار',
      variant: 'warning',
    });

    if (confirmed) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-6xl max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-primary/5 to-primary/10">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center ml-4">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {isEditMode ? 'تعديل المبنى' : 'معالج إنشاء المبنى'}
              </h2>
              <p className="text-gray-600 mt-1">
                {stepDescriptions[wizard.state.currentStep - 1]}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleClose}
              className="border-2 border-gray-300 hover:border-gray-400"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="p-6 border-b">
          <WizardProgress
            currentStep={wizard.state.currentStep}
            totalSteps={5}
            stepTitles={stepTitles}
          />
        </div>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto p-4 min-h-0">
          {renderStep()}
        </div>

        {/* Navigation */}
        <div className="p-6 border-t bg-gray-50">
          <WizardNavigation
            currentStep={wizard.state.currentStep}
            totalSteps={5}
            onNext={wizard.nextStep}
            onPrev={wizard.prevStep}
            onGoToStep={wizard.goToStep}
            onSubmit={handleSubmit}
            isLoading={wizard.isLoading}
            validation={wizard.validateStep(wizard.state.currentStep)}
            canSubmit={wizard.state.currentStep === 5}
          />
        </div>
      </Card>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={confirm.isOpen}
        onClose={confirm.onCancel}
        onConfirm={confirm.onConfirm}
        title={confirm.title}
        description={confirm.description}
        confirmText={confirm.confirmText}
        cancelText={confirm.cancelText}
        variant={confirm.variant}
      />
    </div>
  );
}
