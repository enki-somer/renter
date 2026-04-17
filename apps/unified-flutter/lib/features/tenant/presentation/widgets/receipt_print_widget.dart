import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:ui' as ui show TextDirection;
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/constants/receipt_design_constants.dart';
import 'package:almalakya_mobile/core/utils/arabic_number_converter.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';

/// Receipt print widget - pixel-perfect match with Next.js ReceiptPrint component
class ReceiptPrintWidget extends StatelessWidget {
  final Map<String, dynamic> receipt;
  final Map<String, dynamic> unit;
  final double amount;
  final String paymentMethod;
  final VoidCallback onClose;

  const ReceiptPrintWidget({
    super.key,
    required this.receipt,
    required this.unit,
    required this.amount,
    required this.paymentMethod,
    required this.onClose,
  });

  // Helper to safely convert dynamic value to double
  double _parseDouble(dynamic value, [double defaultValue = 0.0]) {
    if (value == null) return defaultValue;
    if (value is num) return value.toDouble();
    if (value is String) {
      final parsed = double.tryParse(value);
      return parsed ?? defaultValue;
    }
    return defaultValue;
  }

  // Helper to safely convert dynamic value to int
  int _parseInt(dynamic value, [int defaultValue = 0]) {
    if (value == null) return defaultValue;
    if (value is int) return value;
    if (value is num) return value.toInt();
    if (value is String) {
      final parsed = int.tryParse(value);
      return parsed ?? defaultValue;
    }
    return defaultValue;
  }

  // Calculate remaining balance for partial payments (including service fee)
  // Matches Next.js calculateRemainingBalance function
  double _calculateRemainingBalance(Map<String, dynamic>? receiptData) {
    // If receipt_data has remaining_balance, use it (most accurate)
    if (receiptData?['remaining_balance'] != null) {
      final remaining = _parseDouble(receiptData!['remaining_balance']);
      return remaining > 0 ? remaining : 0.0;
    }

    // Otherwise calculate from cumulative_paid_amount if available
    if (receiptData?['cumulative_paid_amount'] != null) {
      final rentAmount = _parseDouble(
        receiptData?['rent_amount'] ?? unit['lease']?['rent_amount'],
      );
      final servicesFee = _parseDouble(
        receiptData?['services_fee'] ?? unit['lease']?['services_fee'],
      );
      final totalAmount = rentAmount + servicesFee;
      final cumulativePaid = _parseDouble(receiptData!['cumulative_paid_amount']);
      return (totalAmount - cumulativePaid) > 0 ? (totalAmount - cumulativePaid) : 0.0;
    }

    // Fallback: calculate from single receipt amount
    final rentAmount = _parseDouble(
      receiptData?['rent_amount'] ?? unit['lease']?['rent_amount'],
    );
    final servicesFee = _parseDouble(
      receiptData?['services_fee'] ?? unit['lease']?['services_fee'],
    );
    final totalAmount = rentAmount + servicesFee;
    return (totalAmount - amount) > 0 ? (totalAmount - amount) : 0.0;
  }

  String _formatCurrency(dynamic amount) {
    final numAmount = _parseDouble(amount);
    if (numAmount.isNaN) return '0';
    return NumberFormat('#,##0', 'en_US').format(numAmount.toInt());
  }

  String _formatDate(String dateString) {
    try {
      final date = DateTime.parse(dateString);
      final day = date.day;
      final month = DateFormatter.arabicMonths[date.month - 1];
      final year = date.year;
      return '$day $month $year';
    } catch (e) {
      return dateString;
    }
  }

  String _getMonthName(dynamic month) {
    final monthInt = _parseInt(month);
    if (monthInt >= 1 && monthInt <= 12) {
      return DateFormatter.arabicMonths[monthInt - 1];
    }
    return '';
  }

  @override
  Widget build(BuildContext context) {
    final receiptData = receipt['receipt_data'] as Map<String, dynamic>?;
    final isInsurancePayment = receiptData?['payment_type'] == 'insurance';
    final isProrataPayment = receiptData?['payment_type'] == 'prorata';
    
    final rentAmount = _parseDouble(
      receiptData?['rent_amount'] ?? unit['lease']?['rent_amount'],
    );
    final servicesFee = _parseDouble(
      receiptData?['services_fee'] ?? unit['lease']?['services_fee'],
    );
    final totalAmount = rentAmount + servicesFee;
    final remainingBalance = _calculateRemainingBalance(receiptData);
    final isPartialPayment = !isInsurancePayment && !isProrataPayment && remainingBalance > 0;

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: Container(
        color: ReceiptDesignConstants.colorWhite,
        padding: EdgeInsets.all(ReceiptDesignConstants.paddingMobile),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Receipt Header - Compact for thermal
            _buildReceiptHeader(
              receipt: receipt,
              isInsurancePayment: isInsurancePayment,
            ),
            
            SizedBox(height: ReceiptDesignConstants.receiptHeaderMarginBottom),
            
            // Collector Info - Compact
            _buildCollectorInfo(receipt: receipt),
            
            SizedBox(height: ReceiptDesignConstants.receiptSectionMarginBottom),
            
            // Renter Name - Prominent Display (Critical)
            _buildRenterName(unit: unit),
            
            SizedBox(height: ReceiptDesignConstants.receiptSectionMarginBottom),
            
            // Unit Info - Compact
            _buildUnitInfo(unit: unit),
            
            SizedBox(height: ReceiptDesignConstants.receiptSectionMarginBottom),
            
            // Payment Details - Compact
            _buildPaymentDetails(
              receiptData: receiptData,
              unit: unit,
              amount: amount,
              paymentMethod: paymentMethod,
              rentAmount: rentAmount,
              servicesFee: servicesFee,
              totalAmount: totalAmount,
              remainingBalance: remainingBalance,
              isInsurancePayment: isInsurancePayment,
              isProrataPayment: isProrataPayment,
              isPartialPayment: isPartialPayment,
            ),
            
            SizedBox(height: ReceiptDesignConstants.receiptFooterMarginTop),
            
            // Footer - Compact
            _buildFooter(receipt: receipt),
          ],
        ),
      ),
    );
  }

  Widget _buildReceiptHeader({
    required Map<String, dynamic> receipt,
    required bool isInsurancePayment,
  }) {
    return Container(
      margin: EdgeInsets.only(bottom: ReceiptDesignConstants.receiptHeaderMarginBottom),
      padding: EdgeInsets.only(bottom: ReceiptDesignConstants.receiptHeaderPaddingBottom),
      decoration: BoxDecoration(
        border: Border(
          bottom: BorderSide(
            color: ReceiptDesignConstants.colorBlack,
            width: ReceiptDesignConstants.borderWidth2,
          ),
        ),
      ),
      child: Column(
        children: [
          Text(
            isInsurancePayment ? 'إيصال استلام تأمين' : 'إيصال استلام',
            textAlign: TextAlign.center,
            style: ReceiptDesignConstants.getTextStyle(
              fontSize: ReceiptDesignConstants.fontSizeH1Mobile,
              fontWeight: ReceiptDesignConstants.fontWeightBold,
              color: ReceiptDesignConstants.colorBlack,
              height: ReceiptDesignConstants.lineHeight1_2,
            ),
          ),
          SizedBox(height: ReceiptDesignConstants.spacing1),
          Text(
            isInsurancePayment ? 'Insurance Receipt' : 'Receipt',
            textAlign: TextAlign.center,
            style: ReceiptDesignConstants.getTextStyle(
              fontSize: ReceiptDesignConstants.fontSizeSubtitleMobile,
              color: ReceiptDesignConstants.colorBlack,
            ),
          ),
          SizedBox(height: ReceiptDesignConstants.spacing2),
          Text(
            'رقم الإيصال: ${receipt['receipt_number'] ?? ''}',
            textAlign: TextAlign.center,
            style: ReceiptDesignConstants.getTextStyle(
              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
              color: ReceiptDesignConstants.colorBlack,
            ),
          ),
          SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
          Text(
            'التاريخ: ${_formatDate(receipt['issued_date'] ?? '')}',
            textAlign: TextAlign.center,
            style: ReceiptDesignConstants.getTextStyle(
              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
              color: ReceiptDesignConstants.colorBlack,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCollectorInfo({required Map<String, dynamic> receipt}) {
    return Container(
      margin: EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
      padding: EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionPaddingBottom),
      decoration: BoxDecoration(
        border: Border(
          bottom: BorderSide(
            color: ReceiptDesignConstants.colorBlack,
            width: ReceiptDesignConstants.borderWidth1,
          ),
        ),
      ),
      child: Text(
        'المحصل: ${receipt['collector_name'] ?? ''}',
        style: ReceiptDesignConstants.getTextStyle(
          fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
          fontWeight: ReceiptDesignConstants.fontWeightBold,
          color: ReceiptDesignConstants.colorBlack,
        ),
      ),
    );
  }

  Widget _buildRenterName({required Map<String, dynamic> unit}) {
    final renterName = unit['renter']?['name'] ?? 'لا يوجد';
    
    return Container(
      margin: EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
      padding: EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionPaddingBottom),
      decoration: BoxDecoration(
        border: Border(
          bottom: BorderSide(
            color: ReceiptDesignConstants.colorBlack,
            width: ReceiptDesignConstants.borderWidth2,
          ),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            'المستأجر',
            style: ReceiptDesignConstants.getTextStyle(
              fontSize: ReceiptDesignConstants.fontSizeSubtitleMobile,
              fontWeight: ReceiptDesignConstants.fontWeightBold,
              color: ReceiptDesignConstants.colorBlack,
            ),
          ),
          SizedBox(height: ReceiptDesignConstants.spacing2),
          Container(
            padding: EdgeInsets.symmetric(
              vertical: ReceiptDesignConstants.paddingMobile,
            ),
            decoration: BoxDecoration(
              color: ReceiptDesignConstants.colorGray100,
              borderRadius: BorderRadius.circular(ReceiptDesignConstants.borderRadius4),
            ),
            child: Text(
              renterName,
              textAlign: TextAlign.center,
              style: ReceiptDesignConstants.getTextStyle(
                fontSize: ReceiptDesignConstants.fontSizeRenterNameMobile,
                fontWeight: ReceiptDesignConstants.fontWeightBold,
                color: ReceiptDesignConstants.colorBlack,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildUnitInfo({required Map<String, dynamic> unit}) {
    return Container(
      margin: EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
      padding: EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionPaddingBottom),
      decoration: BoxDecoration(
        border: Border(
          bottom: BorderSide(
            color: ReceiptDesignConstants.colorBlack,
            width: ReceiptDesignConstants.borderWidth1,
          ),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            'معلومات الوحدة',
            style: ReceiptDesignConstants.getTextStyle(
              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
              fontWeight: ReceiptDesignConstants.fontWeightBold,
              color: ReceiptDesignConstants.colorBlack,
            ),
          ),
          SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
          _buildInfoRow(
            label: 'المبنى:',
            value: (unit['building_name_ar'] != null && 
                    (unit['building_name_ar'] as String).isNotEmpty)
                ? unit['building_name_ar'] as String
                : (unit['building_name'] != null && 
                    (unit['building_name'] as String).isNotEmpty)
                    ? unit['building_name'] as String
                    : 'غير محدد',
          ),
          SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
          _buildInfoRow(
            label: 'الوحدة:',
            value: '${unit['unit_number'] ?? ''}${unit['floor_number'] != null ? ' (ط${unit['floor_number']})' : ''}',
          ),
          if (unit['renter']?['phone'] != null) ...[
            SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
            _buildInfoRow(
              label: 'الهاتف:',
              value: unit['renter']!['phone'] ?? '',
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildPaymentDetails({
    required Map<String, dynamic>? receiptData,
    required Map<String, dynamic> unit,
    required double amount,
    required String paymentMethod,
    required double rentAmount,
    required double servicesFee,
    required double totalAmount,
    required double remainingBalance,
    required bool isInsurancePayment,
    required bool isProrataPayment,
    required bool isPartialPayment,
  }) {
    return Container(
      margin: EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
      padding: EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionPaddingBottom),
      decoration: BoxDecoration(
        border: Border(
          bottom: BorderSide(
            color: ReceiptDesignConstants.colorBlack,
            width: ReceiptDesignConstants.borderWidth2,
          ),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            isInsurancePayment ? 'تفاصيل دفع التأمين' : 'تفاصيل الدفع',
            style: ReceiptDesignConstants.getTextStyle(
              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
              fontWeight: ReceiptDesignConstants.fontWeightBold,
              color: ReceiptDesignConstants.colorBlack,
            ),
          ),
          SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
          
          // Pro-rata payment details
          if (isProrataPayment && receiptData?['prorata_days'] != null)
            _buildProrataBox(receiptData: receiptData!),
          
          // Period information - only show for rent payments (not pro-rata)
          if (!isInsurancePayment && !isProrataPayment && 
              receiptData?['period_month'] != null && receiptData?['period_year'] != null)
            _buildInfoRow(
              label: 'الفترة:',
              value: '${_getMonthName(receiptData!['period_month'])} ${receiptData['period_year']}',
            ),
          
          // Rent amount and services_fee breakdown - only show for rent payments (not pro-rata)
          if (!isInsurancePayment && !isProrataPayment && unit['lease'] != null) ...[
            SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
            _buildInfoRow(
              label: 'مبلغ الإيجار:',
              value: '${_formatCurrency(receiptData?['rent_amount'] ?? rentAmount)} د.ع',
            ),
            SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
            _buildInfoRow(
              label: 'رسوم الخدمات:',
              value: '${_formatCurrency(servicesFee)} د.ع',
            ),
            SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
            Container(
              padding: EdgeInsets.only(top: ReceiptDesignConstants.spacing1),
              decoration: BoxDecoration(
                border: Border(
                  top: BorderSide(
                    color: ReceiptDesignConstants.colorGray300,
                    width: ReceiptDesignConstants.borderWidth1,
                  ),
                ),
              ),
              child: _buildInfoRow(
                label: 'المبلغ الإجمالي المستحق:',
                value: '${_formatCurrency(totalAmount)} د.ع',
                isBold: true,
              ),
            ),
          ],
          
          // Insurance amount - only show for insurance payments
          if (isInsurancePayment) ...[
            SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
            _buildInfoRow(
              label: 'مبلغ التأمين:',
              value: '${_formatCurrency(amount)} د.ع',
              isBold: true,
            ),
          ],
          
          SizedBox(height: ReceiptDesignConstants.spacing2),
          
          // Amount paid section
          Container(
            padding: EdgeInsets.only(top: ReceiptDesignConstants.spacing2),
            decoration: BoxDecoration(
              border: Border(
                top: BorderSide(
                  color: ReceiptDesignConstants.colorBlack,
                  width: ReceiptDesignConstants.borderWidth1,
                ),
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _buildInfoRow(
                  label: isInsurancePayment 
                      ? 'المبلغ المحصل (تأمين):'
                      : isProrataPayment 
                          ? 'المبلغ المحصل (دخول مبكر):'
                          : 'المبلغ المحصل:',
                  value: '${_formatCurrency(amount)} د.ع',
                  isBold: true,
                  valueFontSize: ReceiptDesignConstants.fontSize16,
                ),
                SizedBox(height: ReceiptDesignConstants.spacing1),
                Text(
                  'فقط ${ArabicNumberConverter.numberToArabicWords(amount.toInt())} دينار عراقي لا غير'
                      '${isInsurancePayment ? ' (تأمين)' : ''}'
                      '${isProrataPayment ? ' (دخول مبكر)' : ''}',
                  style: ReceiptDesignConstants.getTextStyle(
                    fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                    fontWeight: ReceiptDesignConstants.fontWeightMedium,
                    color: ReceiptDesignConstants.colorBlack,
                  ),
                ),
              ],
            ),
          ),
          
          // Remaining balance - only show for partial rent payments
          if (isPartialPayment) ...[
            SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
            _buildInfoRow(
              label: 'المبلغ المتبقي:',
              value: '${_formatCurrency(remainingBalance)} د.ع',
              isBold: true,
              valueColor: ReceiptDesignConstants.colorRed600,
            ),
          ],
          
          SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
          _buildInfoRow(
            label: 'طريقة الدفع:',
            value: paymentMethod,
          ),
          
          // Notes
          if (receiptData?['notes'] != null && receiptData!['notes'].toString().isNotEmpty) ...[
            SizedBox(height: ReceiptDesignConstants.spacing2),
            Container(
              padding: EdgeInsets.only(top: ReceiptDesignConstants.spacing2),
              decoration: BoxDecoration(
                border: Border(
                  top: BorderSide(
                    color: ReceiptDesignConstants.colorBlack,
                    width: ReceiptDesignConstants.borderWidth1,
                  ),
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    'ملاحظات:',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                      fontWeight: ReceiptDesignConstants.fontWeightBold,
                      color: ReceiptDesignConstants.colorBlack,
                    ),
                  ),
                  SizedBox(height: ReceiptDesignConstants.spacing1),
                  Text(
                    receiptData['notes'].toString(),
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                      color: ReceiptDesignConstants.colorBlack,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildProrataBox({required Map<String, dynamic> receiptData}) {
    return Container(
      margin: EdgeInsets.only(bottom: ReceiptDesignConstants.prorataBoxMarginBottom),
      padding: EdgeInsets.all(ReceiptDesignConstants.prorataBoxPadding),
      decoration: BoxDecoration(
        color: ReceiptDesignConstants.colorPurple50,
        border: Border.all(
          color: ReceiptDesignConstants.colorPurple200,
          width: ReceiptDesignConstants.borderWidth1,
        ),
        borderRadius: BorderRadius.circular(ReceiptDesignConstants.borderRadius4),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _buildInfoRow(
            label: 'نوع الدفع:',
            value: 'دخول مبكر',
            isBold: true,
            valueColor: ReceiptDesignConstants.colorPurple700,
          ),
          SizedBox(height: ReceiptDesignConstants.spacing1),
          _buildInfoRow(
            label: 'عدد الأيام:',
            value: '${_parseInt(receiptData['prorata_days'])} يوم',
            valueColor: ReceiptDesignConstants.colorPurple700,
          ),
          if (receiptData['period_month'] != null && receiptData['period_year'] != null) ...[
            SizedBox(height: ReceiptDesignConstants.spacing1),
            _buildInfoRow(
              label: 'الفترة:',
              value: '${_getMonthName(receiptData['period_month'])} ${_parseInt(receiptData['period_year'])}',
              valueColor: ReceiptDesignConstants.colorPurple700,
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildInfoRow({
    required String label,
    required String value,
    bool isBold = false,
    Color? valueColor,
    double? valueFontSize,
  }) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: ReceiptDesignConstants.getTextStyle(
            fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
            fontWeight: isBold ? ReceiptDesignConstants.fontWeightBold : null,
            color: ReceiptDesignConstants.colorBlack,
          ),
        ),
        Text(
          value,
          style: ReceiptDesignConstants.getTextStyle(
            fontSize: valueFontSize ?? ReceiptDesignConstants.fontSizeBodyMobile,
            fontWeight: isBold ? ReceiptDesignConstants.fontWeightBold : ReceiptDesignConstants.fontWeightMedium,
            color: valueColor ?? ReceiptDesignConstants.colorBlack,
          ),
        ),
      ],
    );
  }

  Widget _buildFooter({required Map<String, dynamic> receipt}) {
    return Container(
      margin: EdgeInsets.only(top: ReceiptDesignConstants.receiptFooterMarginTop),
      padding: EdgeInsets.only(top: ReceiptDesignConstants.receiptFooterPaddingTop),
      decoration: BoxDecoration(
        border: Border(
          top: BorderSide(
            color: ReceiptDesignConstants.colorBlack,
            width: ReceiptDesignConstants.borderWidth2,
          ),
        ),
      ),
      child: Column(
        children: [
          Text(
            'الملكية للخدمات القانونية- قسم ادارة العقود',
            textAlign: TextAlign.center,
            style: ReceiptDesignConstants.getTextStyle(
              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
              color: ReceiptDesignConstants.colorBlack,
            ),
          ),
          SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
          Text(
            '${receipt['receipt_number'] ?? ''} | ${_formatDate(receipt['issued_date'] ?? '')}',
            textAlign: TextAlign.center,
            style: ReceiptDesignConstants.getTextStyle(
              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
              color: ReceiptDesignConstants.colorBlack,
            ),
          ),
        ],
      ),
    );
  }
}
