'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, Save, AlertCircle } from 'lucide-react';
import { Button } from '../../ui/button';
import { WizardValidation } from '../../../types/wizard';

interface WizardNavigationProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onGoToStep: (step: number) => void;
  onSubmit: () => void;
  isLoading: boolean;
  validation: WizardValidation;
  canSubmit: boolean;
}

export default function WizardNavigation({
  currentStep,
  totalSteps,
  onNext,
  onPrev,
  onGoToStep,
  onSubmit,
  isLoading,
  validation,
  canSubmit,
}: WizardNavigationProps) {
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === totalSteps;

  return (
    <div className="flex items-center justify-between">
      {/* Previous Button */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          onClick={onPrev}
          disabled={isFirstStep || isLoading}
          className="flex items-center gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          السابق
        </Button>
        
        {/* Step Jump Buttons */}
        {!isFirstStep && (
          <div className="flex gap-1">
            {Array.from({ length: currentStep - 1 }, (_, index) => {
              const stepNumber = index + 1;
              return (
                <Button
                  key={stepNumber}
                  variant="ghost"
                  size="sm"
                  onClick={() => onGoToStep(stepNumber)}
                  disabled={isLoading}
                  className="w-8 h-8 p-0 text-xs"
                >
                  {stepNumber}
                </Button>
              );
            })}
          </div>
        )}
      </div>

      {/* Validation Messages */}
      <div className="flex-1 flex justify-center">
        {!validation.isValid && Object.keys(validation.errors).length > 0 && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 px-3 py-2 rounded-lg">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm font-medium">
              {Object.values(validation.errors)[0]}
            </span>
          </div>
        )}
        
        {validation.isValid && Object.keys(validation.warnings).length > 0 && (
          <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm font-medium">
              {Object.values(validation.warnings)[0]}
            </span>
          </div>
        )}
      </div>

      {/* Next/Submit Button */}
      <div className="flex items-center gap-3">
        {isLastStep ? (
          <Button
            onClick={onSubmit}
            disabled={!canSubmit || !validation.isValid || isLoading}
            loading={isLoading}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
          >
            <Save className="w-4 h-4" />
            إنشاء المبنى
          </Button>
        ) : (
          <Button
            onClick={onNext}
            disabled={!validation.isValid || isLoading}
            className="flex items-center gap-2"
          >
            التالي
            <ChevronRight className="w-4 h-4" />
          </Button>
        )}
        
        {/* Step Jump Buttons for Next Steps */}
        {!isLastStep && (
          <div className="flex gap-1">
            {Array.from({ length: totalSteps - currentStep }, (_, index) => {
              const stepNumber = currentStep + index + 1;
              return (
                <Button
                  key={stepNumber}
                  variant="ghost"
                  size="sm"
                  onClick={() => onGoToStep(stepNumber)}
                  disabled={isLoading || !validation.isValid}
                  className="w-8 h-8 p-0 text-xs opacity-50"
                >
                  {stepNumber}
                </Button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
