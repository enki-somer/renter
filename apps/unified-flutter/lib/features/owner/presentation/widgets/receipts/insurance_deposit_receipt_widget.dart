import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/constants/receipt_design_constants.dart';
import 'package:almalakya_mobile/core/utils/arabic_number_converter.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';

class DepositReceipt {
  final String id;
  final String receiptNumber;
  final double amount;
  final String issuedDate;

  DepositReceipt({
    required this.id,
    required this.receiptNumber,
    required this.amount,
    required this.issuedDate,
  });

  factory DepositReceipt.fromJson(Map<String, dynamic> json) {
    return DepositReceipt(
      id: json['id']?.toString() ?? '',
      receiptNumber: json['receipt_number']?.toString() ?? '',
      amount: (json['amount'] is num) ? (json['amount'] as num).toDouble() : 0.0,
      issuedDate: json['issued_date']?.toString() ?? DateTime.now().toIso8601String(),
    );
  }
}

class InsuranceDepositData {
  final String id;
  final double insuranceAmount;
  final String? depositDate;
  final String? notes;
  final String? notesAr;
  final String? ownerName;
  final String? buildingNameAr;
  final String? unitNumber;
  final String? unitDisplayName;
  final DepositReceipt? depositReceipt;

  InsuranceDepositData({
    required this.id,
    required this.insuranceAmount,
    this.depositDate,
    this.notes,
    this.notesAr,
    this.ownerName,
    this.buildingNameAr,
    this.unitNumber,
    this.unitDisplayName,
    this.depositReceipt,
  });

  factory InsuranceDepositData.fromJson(Map<String, dynamic> json) {
    return InsuranceDepositData(
      id: json['id']?.toString() ?? '',
      insuranceAmount: (json['insurance_amount'] is num)
          ? (json['insurance_amount'] as num).toDouble()
          : 0.0,
      depositDate: json['deposit_date']?.toString(),
      notes: json['notes']?.toString(),
      notesAr: json['notes_ar']?.toString(),
      ownerName: json['owner'] != null
          ? (json['owner'] is Map
              ? json['owner']['name']?.toString()
              : null)
          : null,
      buildingNameAr: json['building'] != null
          ? (json['building'] is Map
              ? json['building']['name_ar']?.toString()
              : null)
          : null,
      unitNumber: json['unit'] != null
          ? (json['unit'] is Map
              ? json['unit']['unit_number']?.toString()
              : null)
          : null,
      unitDisplayName: json['unit'] != null
          ? (json['unit'] is Map
              ? json['unit']['unit_display_name']?.toString()
              : null)
          : null,
      depositReceipt: json['deposit_receipt'] != null
          ? DepositReceipt.fromJson(json['deposit_receipt'] is Map
              ? json['deposit_receipt'] as Map<String, dynamic>
              : {})
          : null,
    );
  }
}

class InsuranceDepositReceiptWidget extends StatelessWidget {
  final InsuranceDepositData deposit;
  final GlobalKey? repaintKey;

  const InsuranceDepositReceiptWidget({
    super.key,
    required this.deposit,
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

  String _formatDate(String? dateStr) {
    if (dateStr == null || dateStr.isEmpty) return '-';
    try {
      final date = DateTime.parse(dateStr);
      return '${date.day} ${DateFormatter.arabicMonths[date.month - 1]} ${date.year}';
    } catch (e) {
      return dateStr;
    }
  }

  @override
  Widget build(BuildContext context) {
    final receipt = deposit.depositReceipt;
    if (receipt == null) {
      return const SizedBox.shrink();
    }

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
                    'إيصال إيداع التأمين',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeH1Mobile,
                      fontWeight: ReceiptDesignConstants.fontWeightBold,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: ReceiptDesignConstants.spacing1),
                  Text(
                    'Insurance Deposit Receipt',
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

            // Owner Info
            if (deposit.ownerName != null)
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
                            'المالك',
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
                                deposit.ownerName!,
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
                  if (deposit.buildingNameAr != null)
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
                          deposit.buildingNameAr!,
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            fontWeight: ReceiptDesignConstants.fontWeightMedium,
                          ),
                        ),
                      ],
                    ),
                  if (deposit.unitDisplayName != null || deposit.unitNumber != null)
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
                          deposit.unitDisplayName ?? deposit.unitNumber ?? '',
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

            // Deposit Details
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
                      'تفاصيل الإيداع',
                      style: ReceiptDesignConstants.getTextStyle(
                        fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                        fontWeight: ReceiptDesignConstants.fontWeightBold,
                      ),
                    ),
                  ),
                  const SizedBox(height: ReceiptDesignConstants.receiptSectionInternalSpacing),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'تاريخ الإيداع:',
                        style: ReceiptDesignConstants.getTextStyle(
                          fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                          fontWeight: ReceiptDesignConstants.fontWeightBold,
                        ),
                      ),
                      Text(
                        _formatDate(deposit.depositDate),
                        style: ReceiptDesignConstants.getTextStyle(
                          fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                          fontWeight: ReceiptDesignConstants.fontWeightMedium,
                        ),
                      ),
                    ],
                  ),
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
                              'مبلغ التأمين المودع:',
                              style: ReceiptDesignConstants.getTextStyle(
                                fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                                fontWeight: ReceiptDesignConstants.fontWeightBold,
                              ),
                            ),
                            Text(
                              _formatCurrency(deposit.insuranceAmount),
                              style: ReceiptDesignConstants.getTextStyle(
                                fontSize: ReceiptDesignConstants.fontSize16,
                                fontWeight: ReceiptDesignConstants.fontWeightBold,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: ReceiptDesignConstants.spacing1),
                        Text(
                          'فقط ${ArabicNumberConverter.numberToArabicWords(deposit.insuranceAmount.toInt())} دينار عراقي لا غير (تأمين)',
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                            fontWeight: ReceiptDesignConstants.fontWeightMedium,
                          ),
                          textAlign: TextAlign.center,
                        ),
                      ],
                    ),
                  ),
                  if (deposit.notesAr != null || deposit.notes != null)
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
                            deposit.notesAr ?? deposit.notes ?? '',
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
                    'شكراً لاستخدامك نظام إدارة الإيجارات',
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
                  const SizedBox(height: ReceiptDesignConstants.spacing2),
                  Text(
                    'ملاحظة: هذا الإيصال لإيداع التأمين ولا يتم احتسابه في الأرباح أو المصروفات',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                      color: ReceiptDesignConstants.colorGray600,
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
