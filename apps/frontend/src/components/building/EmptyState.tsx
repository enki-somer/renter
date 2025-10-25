'use client';

import React from 'react';
import { 
  Building2, 
  Plus, 
  ArrowRight, 
  Sparkles,
  Home,
  Users,
  DollarSign
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';

interface EmptyStateProps {
  onCreateBuilding: () => void;
  onShowWizard: () => void;
}

export default function EmptyState({ onCreateBuilding, onShowWizard }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6">
      {/* Animated Background Elements */}
      <div className="relative w-full max-w-2xl">
        {/* Floating Elements */}
        <div className="absolute top-0 left-1/4 w-16 h-16 bg-primary/10 rounded-full animate-pulse" />
        <div className="absolute top-8 right-1/4 w-12 h-12 bg-accent/10 rounded-full animate-pulse delay-1000" />
        <div className="absolute bottom-8 left-1/3 w-8 h-8 bg-primary/20 rounded-full animate-pulse delay-2000" />
        
        {/* Main Content */}
        <Card className="glass-card bg-gradient-to-br from-white/90 to-white/70 backdrop-blur-xl border-white/30 p-12 text-center relative overflow-hidden">
          {/* Decorative Sparkles */}
          <div className="absolute top-4 right-4">
            <Sparkles className="w-6 h-6 text-primary/30 animate-pulse" />
          </div>
          <div className="absolute bottom-4 left-4">
            <Sparkles className="w-4 h-4 text-accent/30 animate-pulse delay-1000" />
          </div>
          
          {/* Main Icon */}
          <div className="relative mb-8">
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-primary/80 rounded-3xl flex items-center justify-center mx-auto shadow-2xl">
              <Building2 className="w-12 h-12 text-white" />
            </div>
            {/* Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent rounded-3xl blur-xl scale-110" />
          </div>

          {/* Title and Description */}
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            ابدأ رحلتك في إدارة العقارات
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
            أنشئ أول مبنى لك وابدأ في إدارة الوحدات السكنية والإيجارات بطريقة احترافية
          </p>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="flex flex-col items-center p-4 bg-white/50 rounded-xl">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-3">
                <Home className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">إدارة الوحدات</h3>
              <p className="text-sm text-gray-600 text-center">تنظيم وإدارة جميع الوحدات السكنية</p>
            </div>
            
            <div className="flex flex-col items-center p-4 bg-white/50 rounded-xl">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-3">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">تتبع المستأجرين</h3>
              <p className="text-sm text-gray-600 text-center">إدارة معلومات المستأجرين والعقود</p>
            </div>
            
            <div className="flex flex-col items-center p-4 bg-white/50 rounded-xl">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-3">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">تتبع المدفوعات</h3>
              <p className="text-sm text-gray-600 text-center">مراقبة الإيرادات والمدفوعات</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={onShowWizard}
              size="lg"
              className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white shadow-lg hover:shadow-xl transition-all duration-300 px-8 py-4 text-lg font-semibold"
            >
              <Plus className="w-5 h-5 ml-2" />
              إنشاء مبنى جديد
              <ArrowRight className="w-5 h-5 mr-2" />
            </Button>
            
           
          </div>

          {/* Help Text */}
         
        </Card>
      </div>
    </div>
  );
}
