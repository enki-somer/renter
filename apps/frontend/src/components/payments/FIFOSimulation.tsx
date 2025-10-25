'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { formatCurrency } from '../../utils/formatters';
import { Payment } from '../../types';
import { 
  CheckCircle, 
  Clock, 
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Calculator
} from 'lucide-react';

interface FIFOSimulationProps {
  payments: Payment[];
  paymentAmount: number;
  className?: string;
}

interface SimulatedPayment extends Payment {
  appliedAmount: number;
  newPaidAmount: number;
  newBalance: number;
  newCarryover: number;
  isFullyPaid: boolean;
  isAffected: boolean;
  currentCarryover?: number;
  currentTotal?: number;
  currentBalance?: number;
}

export function FIFOSimulation({ 
  payments, 
  paymentAmount, 
  className = '' 
}: FIFOSimulationProps) {
  // CORRECTED FIFO Simulation - matches backend logic exactly
  const simulatePayment = (payments: Payment[], amount: number): SimulatedPayment[] => {
    console.log('🎯 CORRECTED FIFO Simulation - Starting with:', { payments: payments.length, amount });
    
    // Step 1: Create initial simulation with current data
    const simulated: SimulatedPayment[] = payments.map(payment => ({
      ...payment,
      appliedAmount: 0,
      newPaidAmount: parseFloat(payment.paid_amount.toString()),
      newBalance: parseFloat(payment.balance.toString()),
      newCarryover: parseFloat(payment.carryover_amount.toString()),
      isFullyPaid: false,
      isAffected: false
    }));
    
    let remainingAmount = amount;
    
    // Step 2: Apply FIFO payment with carryover recalculation after each payment
    for (let i = 0; i < simulated.length; i++) {
      const payment = simulated[i];
      
      if (remainingAmount <= 0) break;
      
      // Get current balance (including updated carryover from previous iterations)
      const currentBalance = payment.newBalance;
      const amountToApply = Math.min(remainingAmount, currentBalance);
      const newPaidAmount = payment.newPaidAmount + amountToApply;
      const isFullyPaid = newPaidAmount >= (parseFloat(payment.amount.toString()) + payment.newCarryover);
      
      console.log(`  💰 ${payment.period_start}: Apply ${amountToApply} to balance ${currentBalance}`);
      
      // Update payment
      payment.appliedAmount = amountToApply;
      payment.newPaidAmount = newPaidAmount;
      payment.newBalance = currentBalance - amountToApply;
      payment.isFullyPaid = isFullyPaid;
      payment.isAffected = amountToApply > 0;
      
      remainingAmount -= amountToApply;
      console.log(`  ✅ Applied ${amountToApply} - ${isFullyPaid ? 'FULLY PAID' : 'PARTIAL'}`);
      
      // CRITICAL: Recalculate carryover for ALL payments after each payment
      console.log(`  🔄 Recalculating carryover after ${payment.period_start}...`);
      
      for (let j = 0; j < simulated.length; j++) {
        const simPayment = simulated[j];
        
        // Calculate carryover from previous unpaid payments
        let carryoverAmount = 0;
        for (let k = 0; k < j; k++) {
          const prevPayment = simulated[k];
          const prevBaseAmount = parseFloat(prevPayment.amount.toString());
          const prevNewPaidAmount = prevPayment.newPaidAmount;
          const prevUnpaidBase = prevBaseAmount - prevNewPaidAmount;
          
          if (prevUnpaidBase > 0) {
            carryoverAmount += prevUnpaidBase;
          }
        }
        
        simPayment.newCarryover = carryoverAmount;
        
        // Calculate final total and balance
        const finalTotal = parseFloat(simPayment.amount.toString()) + carryoverAmount;
        const finalBalance = finalTotal - simPayment.newPaidAmount;
        simPayment.newBalance = finalBalance;
        
        console.log(`    🔄 ${simPayment.period_start}: carryover = ${carryoverAmount}, total = ${finalTotal}, balance = ${finalBalance}`);
      }
    }

    console.log('✅ CORRECTED FIFO Simulation completed:', simulated);
    return simulated;
  };

  const simulatedPayments = simulatePayment(payments, paymentAmount);
  const totalApplied = simulatedPayments.reduce((sum, p) => sum + p.appliedAmount, 0);
  const remainingAmount = paymentAmount - totalApplied;

  // Test function to verify simulation logic
  const testFIFOLogic = () => {
    console.log('🧪 TESTING FIFO LOGIC:');
    console.log('📊 Input Data:');
    payments.forEach((payment, index) => {
      console.log(`  Month ${index + 1} (${payment.period_start}):`);
      console.log(`    Base: ${payment.amount}`);
      console.log(`    Paid: ${payment.paid_amount}`);
      console.log(`    Carryover: ${payment.carryover_amount}`);
      console.log(`    Total: ${payment.total_amount}`);
      console.log(`    Balance: ${payment.balance}`);
    });
    
    console.log(`💰 Payment Amount: ${paymentAmount}`);
    console.log('📊 Simulation Results:');
    simulatedPayments.forEach((payment, index) => {
      console.log(`  Month ${index + 1} (${payment.period_start}):`);
      console.log(`    Applied: ${payment.appliedAmount}`);
      console.log(`    New Paid: ${payment.newPaidAmount}`);
      console.log(`    New Carryover: ${payment.newCarryover}`);
      console.log(`    New Balance: ${payment.newBalance}`);
      console.log(`    Status: ${payment.isFullyPaid ? 'FULLY PAID' : 'PARTIAL'}`);
    });
    
    console.log(`✅ Total Applied: ${totalApplied}`);
    console.log(`💰 Remaining: ${remainingAmount}`);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Payment Summary */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2 text-blue-800">
            <Calculator className="h-5 w-5" />
            ملخص الدفعة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-sm text-blue-600 mb-1">المبلغ المدفوع</div>
              <div className="text-xl font-bold text-blue-800">
                {formatCurrency(paymentAmount)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-blue-600 mb-1">المبلغ المتبقي</div>
              <div className={`text-xl font-bold ${remainingAmount > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                {formatCurrency(remainingAmount)}
              </div>
            </div>
          </div>

          {/* Test Button - VERY VISIBLE */}
          <div className="mt-4 p-4 bg-red-100 border-2 border-red-500 rounded-lg">
            <div className="text-center">
              <div className="text-red-700 font-bold text-lg mb-2">
                🚨 DEBUG MODE - NEW CODE LOADED! 🚨
              </div>
              <button
                onClick={testFIFOLogic}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-lg font-bold flex items-center gap-2 mx-auto"
              >
                🧪 Test FIFO Logic (Check Console)
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Before/After Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Before Payment */}
        <Card className="border-gray-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2 text-gray-700">
              <Clock className="h-5 w-5" />
              قبل الدفعة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {payments.map((payment, index) => (
              <div 
                key={payment.id}
                className="p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <span className="font-medium text-gray-700">
                      {new Date(payment.period_start).toLocaleDateString('ar-IQ', { 
                        month: 'long', 
                        year: 'numeric' 
                      })}
                    </span>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-bold ${
                    payment.status === 'paid' ? 'bg-green-100 text-green-700' :
                    payment.status === 'partial' ? 'bg-blue-100 text-blue-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {payment.status === 'paid' ? 'مدفوع' :
                     payment.status === 'partial' ? 'جزئي' : 'غير مدفوع'}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <div className="text-gray-500">الأساسي:</div>
                    <div className="font-bold text-gray-700">{formatCurrency(payment.amount)}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">المتأخرات:</div>
                    <div className="font-bold text-orange-600">{formatCurrency(payment.carryover_amount)}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">المدفوع:</div>
                    <div className="font-bold text-green-600">{formatCurrency(payment.paid_amount)}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">المتبقي:</div>
                    <div className="font-bold text-red-600">{formatCurrency(payment.balance)}</div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* After Payment */}
        <Card className="border-green-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2 text-green-700">
              <ArrowRight className="h-5 w-5" />
              بعد الدفعة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {simulatedPayments.map((payment, index) => (
              <div 
                key={payment.id}
                className={`p-3 rounded-lg border ${
                  payment.isAffected 
                    ? payment.isFullyPaid 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-blue-50 border-blue-200'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                      payment.isAffected 
                        ? payment.isFullyPaid 
                          ? 'bg-green-200 text-green-700' 
                          : 'bg-blue-200 text-blue-700'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {index + 1}
                    </div>
                    <span className="font-medium text-gray-700">
                      {new Date(payment.period_start).toLocaleDateString('ar-IQ', { 
                        month: 'long', 
                        year: 'numeric' 
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {payment.isAffected && (
                      <div className="flex items-center gap-1">
                        {payment.isFullyPaid ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <TrendingUp className="h-4 w-4 text-blue-600" />
                        )}
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          payment.isFullyPaid 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {payment.isFullyPaid ? 'مدفوع بالكامل' : 'مدفوع جزئياً'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                
                {payment.isAffected && (
                  <div className="mb-2 p-2 bg-white rounded border">
                    <div className="text-sm text-gray-600 mb-1">المبلغ المطبق:</div>
                    <div className="font-bold text-blue-600 text-lg">
                      {formatCurrency(payment.appliedAmount)}
                    </div>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <div className="text-gray-500">الأساسي:</div>
                    <div className="font-bold text-gray-700">{formatCurrency(payment.amount)}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">المتأخرات الجديدة:</div>
                    <div className={`font-bold ${
                      payment.newCarryover !== parseFloat(payment.carryover_amount.toString()) 
                        ? 'text-green-600' 
                        : 'text-orange-600'
                    }`}>
                      {formatCurrency(payment.newCarryover)}
                      {payment.newCarryover !== parseFloat(payment.carryover_amount.toString()) && (
                        <TrendingDown className="h-3 w-3 inline ml-1" />
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500">المدفوع الجديد:</div>
                    <div className="font-bold text-green-600">{formatCurrency(payment.newPaidAmount)}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">المتبقي الجديد:</div>
                    <div className={`font-bold ${
                      payment.newBalance > 0 ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {formatCurrency(payment.newBalance)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Summary of Changes */}
      <Card className="border-purple-200 bg-purple-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2 text-purple-800">
            <TrendingUp className="h-5 w-5" />
            ملخص التغييرات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-sm text-purple-600 mb-1">الدفعات المكتملة</div>
              <div className="text-xl font-bold text-green-600">
                {simulatedPayments.filter(p => p.isFullyPaid).length}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-purple-600 mb-1">الدفعات الجزئية</div>
              <div className="text-xl font-bold text-blue-600">
                {simulatedPayments.filter(p => p.isAffected && !p.isFullyPaid).length}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default FIFOSimulation;
