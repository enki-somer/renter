import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/constants/receipt_design_constants.dart';
import 'package:almalakya_mobile/core/utils/arabic_number_converter.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';
import '../../../domain/models/owner_receipt.dart';

class CollectionReceiptWidget extends StatelessWidget {
  final OwnerReceipt receipt;
  final GlobalKey? repaintKey;

  const CollectionReceiptWidget({
    super.key,
    required this.receipt,
    this.repaintKey,
  });

  String _formatCurrency(double amount) {
    final formatter = NumberFormat.currency(
      symbol: 'د.ع',
      decimalDigits: 0,
      locale: 'ar_IQ',
    );
    return formatter.format(amount);
  }

  String _formatDate(String dateStr) {
    try {
      final date = DateTime.parse(dateStr);
      return '${date.day} ${DateFormatter.arabicMonths[date.month - 1]} ${date.year}';
    } catch (e) {
      return dateStr;
    }
  }

  String _getMonthName(int month) {
    return DateFormatter.arabicMonths[month - 1];
  }

  @override
  Widget build(BuildContext context) {
    final receiptData = receipt.receiptData;
    final rentAmount = receiptData?.rentAmount ?? 0.0;
    final servicesFee = receiptData?.servicesFee ?? 0.0;
    final totalAmount = rentAmount + servicesFee;
    final remainingBalance = (totalAmount - receipt.amount).clamp(0.0, double.infinity);
    final isPartialPayment = receiptData?.paymentType != 'prorata' &&
        receiptData?.paymentType != 'insurance' &&
        receipt.amount < totalAmount &&
        totalAmount > 0;

    return RepaintBoundary(
      key: repaintKey,
      child: Container(
        width: double.infinity,
        padding: EdgeInsets.all(ReceiptDesignConstants.paddingMobile),
        color: ReceiptDesignConstants.colorWhite,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.center,
          mainAxisSize: MainAxisSize.min,
          children: [
            // Receipt Header
            Container(
              margin: const EdgeInsets.only(bottom: ReceiptDesignConstants.receiptHeaderMarginBottom),
              padding: const EdgeInsets.only(bottom: ReceiptDesignConstants.receiptHeaderPaddingBottom),
              decoration: const BoxDecoration(
                border: Border(
                  bottom: BorderSide(
                    width: ReceiptDesignConstants.borderWidth2,
                    color: ReceiptDesignConstants.colorBlack,
                  ),
                ),
              ),
              child: Column(
                children: [
                  Text(
                    'إيصال استلام',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeH1Mobile,
                      fontWeight: ReceiptDesignConstants.fontWeightBold,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: ReceiptDesignConstants.spacing1),
                  Text(
                    'Collection Receipt',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeSubtitleMobile,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: ReceiptDesignConstants.spacing2),
                  Text(
                    'رقم الإيصال: ${receipt.receiptNumber}',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeSubtitleMobile,
                    ),
                  ),
                  Text(
                    'التاريخ: ${_formatDate(receipt.issuedDate)}',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeSubtitleMobile,
                    ),
                  ),
                ],
              ),
            ),

            // Collector Info
            if (receipt.collectorNameAr != null || receipt.collectorName != null)
              Container(
                margin: const EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionPaddingBottom),
                      decoration: const BoxDecoration(
                        border: Border(
                          bottom: BorderSide(
                            width: ReceiptDesignConstants.borderWidth1,
                            color: ReceiptDesignConstants.colorBlack,
                          ),
                        ),
                      ),
                      child: Text(
                        'المحصل: ${receipt.collectorNameAr ?? receipt.collectorName ?? ''}',
                        style: ReceiptDesignConstants.getTextStyle(
                          fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                          fontWeight: ReceiptDesignConstants.fontWeightBold,
                        ),
                      ),
                    ),
                  ],
                ),
              ),

            // Renter Name
            if (receipt.renterName != null)
              Container(
                margin: const EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionPaddingBottom),
                      decoration: const BoxDecoration(
                        border: Border(
                          bottom: BorderSide(
                            width: ReceiptDesignConstants.borderWidth2,
                            color: ReceiptDesignConstants.colorBlack,
                          ),
                        ),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'المستأجر',
                            style: ReceiptDesignConstants.getTextStyle(
                              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                              fontWeight: ReceiptDesignConstants.fontWeightBold,
                            ),
                          ),
                          const SizedBox(height: ReceiptDesignConstants.spacing2),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              vertical: ReceiptDesignConstants.spacing3,
                            ),
                            decoration: BoxDecoration(
                              color: ReceiptDesignConstants.colorGray100,
                              borderRadius: BorderRadius.circular(ReceiptDesignConstants.borderRadius4),
                            ),
                            child: Center(
                              child: Text(
                                receipt.renterName!,
                                style: ReceiptDesignConstants.getTextStyle(
                                  fontSize: ReceiptDesignConstants.fontSizeRenterNameMobile,
                                  fontWeight: ReceiptDesignConstants.fontWeightBold,
                                ),
                                textAlign: TextAlign.center,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),

            // Unit Info
            if (receipt.buildingNameAr != null || receipt.unitNumber != null)
              Container(
                margin: const EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionPaddingBottom),
                      decoration: const BoxDecoration(
                        border: Border(
                          bottom: BorderSide(
                            width: ReceiptDesignConstants.borderWidth1,
                            color: ReceiptDesignConstants.colorBlack,
                          ),
                        ),
                      ),
                      child: Text(
                        'معلومات الوحدة',
                        style: ReceiptDesignConstants.getTextStyle(
                          fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                          fontWeight: ReceiptDesignConstants.fontWeightBold,
                        ),
                      ),
                    ),
                    const SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
                    if (receipt.buildingNameAr != null)
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            'المبنى:',
                            style: ReceiptDesignConstants.getTextStyle(
                              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            ),
                          ),
                          Text(
                            receipt.buildingNameAr!,
                            style: ReceiptDesignConstants.getTextStyle(
                              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                              fontWeight: ReceiptDesignConstants.fontWeightMedium,
                            ),
                          ),
                        ],
                      ),
                    if (receipt.unitNumber != null)
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            'الوحدة:',
                            style: ReceiptDesignConstants.getTextStyle(
                              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            ),
                          ),
                          Text(
                            receipt.unitNumber!,
                            style: ReceiptDesignConstants.getTextStyle(
                              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                              fontWeight: ReceiptDesignConstants.fontWeightMedium,
                            ),
                          ),
                        ],
                      ),
                  ],
                ),
              ),

            // Payment Details
            Container(
              margin: const EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.only(bottom: ReceiptDesignConstants.receiptSectionPaddingBottom),
                    decoration: const BoxDecoration(
                      border: Border(
                        bottom: BorderSide(
                          width: ReceiptDesignConstants.borderWidth2,
                          color: ReceiptDesignConstants.colorBlack,
                        ),
                      ),
                    ),
                    child: Text(
                      receiptData?.paymentType == 'insurance'
                          ? 'تفاصيل دفع التأمين'
                          : receiptData?.paymentType == 'prorata'
                              ? 'تفاصيل الدخول المبكر'
                              : 'تفاصيل الدفع',
                      style: ReceiptDesignConstants.getTextStyle(
                        fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                        fontWeight: ReceiptDesignConstants.fontWeightBold,
                      ),
                    ),
                  ),
                  const SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),

                  // Pro-rata payment details
                  if (receiptData?.paymentType == 'prorata' && receiptData?.prorataDays != null)
                    Container(
                      margin: const EdgeInsets.only(bottom: ReceiptDesignConstants.spacing2),
                      padding: const EdgeInsets.all(ReceiptDesignConstants.spacing2),
                      decoration: BoxDecoration(
                        color: ReceiptDesignConstants.colorPurple50,
                        border: Border.all(
                          color: ReceiptDesignConstants.colorPurple200,
                          width: ReceiptDesignConstants.borderWidth1,
                        ),
                        borderRadius: BorderRadius.circular(ReceiptDesignConstants.borderRadius4),
                      ),
                      child: Column(
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'نوع الدفع:',
                                style: ReceiptDesignConstants.getTextStyle(
                                  fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                  fontWeight: ReceiptDesignConstants.fontWeightBold,
                                  color: ReceiptDesignConstants.colorPurple700,
                                ),
                              ),
                              Text(
                                'دخول مبكر',
                                style: ReceiptDesignConstants.getTextStyle(
                                  fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                  fontWeight: ReceiptDesignConstants.fontWeightMedium,
                                  color: ReceiptDesignConstants.colorPurple700,
                                ),
                              ),
                            ],
                          ),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'عدد الأيام:',
                                style: ReceiptDesignConstants.getTextStyle(
                                  fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                  color: ReceiptDesignConstants.colorPurple600,
                                ),
                              ),
                              Text(
                                '${receiptData!.prorataDays} يوم',
                                style: ReceiptDesignConstants.getTextStyle(
                                  fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                  fontWeight: ReceiptDesignConstants.fontWeightMedium,
                                  color: ReceiptDesignConstants.colorPurple700,
                                ),
                              ),
                            ],
                          ),
                          if (receiptData.periodMonth != null && receiptData.periodYear != null)
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  'الفترة:',
                                  style: ReceiptDesignConstants.getTextStyle(
                                    fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                    color: ReceiptDesignConstants.colorPurple600,
                                  ),
                                ),
                                Text(
                                  '${_getMonthName(receiptData.periodMonth!)} ${receiptData.periodYear}',
                                  style: ReceiptDesignConstants.getTextStyle(
                                    fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                    fontWeight: ReceiptDesignConstants.fontWeightMedium,
                                    color: ReceiptDesignConstants.colorPurple700,
                                  ),
                                ),
                              ],
                            ),
                        ],
                      ),
                    ),

                  // Period information
                  if (receiptData?.paymentType != 'prorata' &&
                      receiptData?.paymentType != 'insurance' &&
                      receiptData?.periodMonth != null &&
                      receiptData?.periodYear != null)
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'الفترة:',
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            fontWeight: ReceiptDesignConstants.fontWeightBold,
                          ),
                        ),
                        Text(
                          '${_getMonthName(receiptData!.periodMonth!)} ${receiptData.periodYear}',
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            fontWeight: ReceiptDesignConstants.fontWeightMedium,
                          ),
                        ),
                      ],
                    ),

                  // Insurance amount
                  if (receiptData?.paymentType == 'insurance')
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'مبلغ التأمين:',
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            fontWeight: ReceiptDesignConstants.fontWeightBold,
                          ),
                        ),
                        Text(
                          _formatCurrency(receipt.amount),
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            fontWeight: ReceiptDesignConstants.fontWeightMedium,
                          ),
                        ),
                      ],
                    ),

                  // Rent amount and services_fee breakdown
                  if (receiptData?.paymentType != 'prorata' &&
                      receiptData?.paymentType != 'insurance')
                    Column(
                      children: [
                        if (receiptData?.rentAmount != null)
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'مبلغ الإيجار:',
                                style: ReceiptDesignConstants.getTextStyle(
                                  fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                ),
                              ),
                              Text(
                                _formatCurrency(receiptData!.rentAmount!),
                                style: ReceiptDesignConstants.getTextStyle(
                                  fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                  fontWeight: ReceiptDesignConstants.fontWeightMedium,
                                ),
                              ),
                            ],
                          ),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              'رسوم الخدمات:',
                              style: ReceiptDesignConstants.getTextStyle(
                                fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                              ),
                            ),
                            Text(
                              _formatCurrency(servicesFee),
                              style: ReceiptDesignConstants.getTextStyle(
                                fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                fontWeight: ReceiptDesignConstants.fontWeightMedium,
                              ),
                            ),
                          ],
                        ),
                        Container(
                          margin: const EdgeInsets.only(
                            top: ReceiptDesignConstants.spacing1,
                            bottom: ReceiptDesignConstants.spacing1,
                          ),
                          padding: const EdgeInsets.only(top: ReceiptDesignConstants.spacing1),
                          decoration: const BoxDecoration(
                            border: Border(
                              top: BorderSide(
                                width: ReceiptDesignConstants.borderWidth1,
                                color: ReceiptDesignConstants.colorGray300,
                              ),
                            ),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'المبلغ الإجمالي المستحق:',
                                style: ReceiptDesignConstants.getTextStyle(
                                  fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                  fontWeight: ReceiptDesignConstants.fontWeightBold,
                                ),
                              ),
                              Text(
                                _formatCurrency(totalAmount),
                                style: ReceiptDesignConstants.getTextStyle(
                                  fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                  fontWeight: ReceiptDesignConstants.fontWeightBold,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),

                  // Amount collected
                  Container(
                    margin: const EdgeInsets.only(top: ReceiptDesignConstants.spacing2),
                    padding: const EdgeInsets.only(top: ReceiptDesignConstants.spacing2),
                    decoration: const BoxDecoration(
                      border: Border(
                        top: BorderSide(
                          width: ReceiptDesignConstants.borderWidth1,
                          color: ReceiptDesignConstants.colorBlack,
                        ),
                      ),
                    ),
                    child: Column(
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              receiptData?.paymentType == 'insurance'
                                  ? 'المبلغ المحصل (تأمين):'
                                  : receiptData?.paymentType == 'prorata'
                                      ? 'المبلغ المحصل (دخول مبكر):'
                                      : 'المبلغ المحصل:',
                              style: ReceiptDesignConstants.getTextStyle(
                                fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                fontWeight: ReceiptDesignConstants.fontWeightBold,
                              ),
                            ),
                            Text(
                              _formatCurrency(receipt.amount),
                              style: ReceiptDesignConstants.getTextStyle(
                                fontSize: ReceiptDesignConstants.fontSize16,
                                fontWeight: ReceiptDesignConstants.fontWeightBold,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: ReceiptDesignConstants.spacing1),
                        Text(
                          'فقط ${ArabicNumberConverter.numberToArabicWords(receipt.amount.toInt())} دينار عراقي لا غير${receiptData?.paymentType == 'insurance' ? ' (تأمين)' : receiptData?.paymentType == 'prorata' ? ' (دخول مبكر)' : ''}',
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            fontWeight: ReceiptDesignConstants.fontWeightMedium,
                          ),
                          textAlign: TextAlign.center,
                        ),
                      ],
                    ),
                  ),

                  // Remaining balance
                  if (isPartialPayment)
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'المبلغ المتبقي:',
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            color: ReceiptDesignConstants.colorRed600,
                          ),
                        ),
                        Text(
                          _formatCurrency(remainingBalance),
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            fontWeight: ReceiptDesignConstants.fontWeightBold,
                            color: ReceiptDesignConstants.colorRed600,
                          ),
                        ),
                      ],
                    ),

                  // Payment method
                  if (receipt.paymentMethodAr != null &&
                      receiptData?.paymentType != 'prorata')
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'طريقة الدفع:',
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                          ),
                        ),
                        Text(
                          receipt.paymentMethodAr!,
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            fontWeight: ReceiptDesignConstants.fontWeightMedium,
                          ),
                        ),
                      ],
                    ),

                  // Notes
                  if (receiptData?.notes != null)
                    Container(
                      margin: const EdgeInsets.only(top: ReceiptDesignConstants.spacing2),
                      padding: const EdgeInsets.only(top: ReceiptDesignConstants.spacing2),
                      decoration: const BoxDecoration(
                        border: Border(
                          top: BorderSide(
                            width: ReceiptDesignConstants.borderWidth1,
                            color: ReceiptDesignConstants.colorBlack,
                          ),
                        ),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'ملاحظات:',
                            style: ReceiptDesignConstants.getTextStyle(
                              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                              fontWeight: ReceiptDesignConstants.fontWeightBold,
                            ),
                          ),
                          const SizedBox(height: ReceiptDesignConstants.spacing1),
                          Text(
                            receiptData!.notes!,
                            style: ReceiptDesignConstants.getTextStyle(
                              fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ),

            // Footer
            Container(
              margin: const EdgeInsets.only(top: ReceiptDesignConstants.receiptFooterMarginTop),
              padding: const EdgeInsets.only(top: ReceiptDesignConstants.receiptFooterPaddingTop),
              decoration: const BoxDecoration(
                border: Border(
                  top: BorderSide(
                    width: ReceiptDesignConstants.borderWidth2,
                    color: ReceiptDesignConstants.colorBlack,
                  ),
                ),
              ),
              child: Column(
                children: [
                  Text(
                    'الملكية للخدمات القانونية- قسم ادارة العقود',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: ReceiptDesignConstants.spacing1),
                  Text(
                    '${receipt.receiptNumber} | ${_formatDate(receipt.issuedDate)}',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                    ),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
