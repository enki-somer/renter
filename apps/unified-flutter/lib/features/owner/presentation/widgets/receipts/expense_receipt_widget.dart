import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/constants/receipt_design_constants.dart';
import 'package:almalakya_mobile/core/utils/arabic_number_converter.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../../../domain/models/owner_receipt.dart';

class ExpenseReceiptWidget extends StatelessWidget {
  final OwnerReceipt receipt;
  final GlobalKey? repaintKey;

  const ExpenseReceiptWidget({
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

  String _getStatusLabel(String? status) {
    switch (status) {
      case 'approved':
        return 'معتمد';
      case 'rejected':
        return 'مرفوض';
      case 'pending':
        return 'قيد المراجعة';
      default:
        return 'غير معروف';
    }
  }

  @override
  Widget build(BuildContext context) {
    // Shorten receipt number to first 8 characters
    final receiptNumber = receipt.receiptNumber.isNotEmpty
        ? (receipt.receiptNumber.length > 8
            ? receipt.receiptNumber.substring(0, 8)
            : receipt.receiptNumber)
        : receipt.id
            .substring(0, receipt.id.length > 8 ? 8 : receipt.id.length);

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
            // Logo at top center
            Center(
              child: SvgPicture.asset(
                'assets/images/logo/queen.svg',
                height: 60,
                fit: BoxFit.contain,
              ),
            ),
            const SizedBox(height: ReceiptDesignConstants.spacing2),

            // Receipt Header - matches HTML exactly
            Container(
              margin: const EdgeInsets.only(
                  bottom: ReceiptDesignConstants.receiptHeaderMarginBottom),
              padding: const EdgeInsets.only(
                  bottom: ReceiptDesignConstants.receiptHeaderPaddingBottom),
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
                    'إيصال مصروف',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeH1Mobile,
                      fontWeight: ReceiptDesignConstants.fontWeightBold,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: ReceiptDesignConstants.spacing1),
                  Text(
                    'Expense Receipt',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeSubtitleMobile,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: ReceiptDesignConstants.spacing2),
                  Text(
                    'رقم المصروف: $receiptNumber',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeSubtitleMobile,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: ReceiptDesignConstants.spacing1),
                  Text(
                    'التاريخ: ${_formatDate(receipt.issuedDate)}',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSizeSubtitleMobile,
                    ),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),

            // Status - matches HTML structure
            Container(
              margin: const EdgeInsets.only(
                  bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.only(
                        bottom:
                            ReceiptDesignConstants.receiptSectionPaddingBottom),
                    margin: const EdgeInsets.only(
                        bottom:
                            ReceiptDesignConstants.receiptSectionMarginBottom),
                    decoration: const BoxDecoration(
                      border: Border(
                        bottom: BorderSide(
                          width: ReceiptDesignConstants.borderWidth1,
                          color: ReceiptDesignConstants.colorBlack,
                        ),
                      ),
                    ),
                    child: Text(
                      'الحالة: ${_getStatusLabel(receipt.status)}',
                      style: ReceiptDesignConstants.getTextStyle(
                        fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                        fontWeight: ReceiptDesignConstants.fontWeightBold,
                      ),
                    ),
                  ),
                ],
              ),
            ),

            // Collector Info - matches HTML structure
            if (receipt.collectorNameAr != null ||
                receipt.collectorName != null)
              Container(
                margin: const EdgeInsets.only(
                    bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.only(
                          bottom: ReceiptDesignConstants
                              .receiptSectionPaddingBottom),
                      margin: const EdgeInsets.only(
                          bottom: ReceiptDesignConstants
                              .receiptSectionMarginBottom),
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

            // Building Info - matches HTML structure
            if (receipt.buildingNameAr != null)
              Container(
                margin: const EdgeInsets.only(
                    bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.only(
                          bottom: ReceiptDesignConstants
                              .receiptSectionPaddingBottom),
                      margin: const EdgeInsets.only(
                          bottom: ReceiptDesignConstants
                              .receiptSectionMarginBottom),
                      decoration: const BoxDecoration(
                        border: Border(
                          bottom: BorderSide(
                            width: ReceiptDesignConstants.borderWidth1,
                            color: ReceiptDesignConstants.colorBlack,
                          ),
                        ),
                      ),
                      child: Text(
                        'المبنى: ${receipt.buildingNameAr!}',
                        style: ReceiptDesignConstants.getTextStyle(
                          fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                          fontWeight: ReceiptDesignConstants.fontWeightBold,
                        ),
                      ),
                    ),
                  ],
                ),
              ),

            // Description - matches HTML structure
            if (receipt.descriptionAr != null || receipt.description != null)
              Container(
                margin: const EdgeInsets.only(
                    bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.only(
                          bottom: ReceiptDesignConstants
                              .receiptSectionPaddingBottom),
                      margin: const EdgeInsets.only(
                          bottom: ReceiptDesignConstants
                              .receiptSectionMarginBottom),
                      decoration: const BoxDecoration(
                        border: Border(
                          bottom: BorderSide(
                            width: ReceiptDesignConstants.borderWidth1,
                            color: ReceiptDesignConstants.colorBlack,
                          ),
                        ),
                      ),
                      child: Text(
                        'الوصف',
                        style: ReceiptDesignConstants.getTextStyle(
                          fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                          fontWeight: ReceiptDesignConstants.fontWeightBold,
                        ),
                      ),
                    ),
                    Text(
                      receipt.descriptionAr ?? receipt.description ?? '',
                      style: ReceiptDesignConstants.getTextStyle(
                        fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                        fontWeight: ReceiptDesignConstants.fontWeightMedium,
                      ),
                    ),
                  ],
                ),
              ),

            // Expense Amount - matches HTML structure exactly
            Container(
              margin: const EdgeInsets.only(
                  bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.only(
                        bottom:
                            ReceiptDesignConstants.receiptSectionPaddingBottom),
                    margin: const EdgeInsets.only(
                        bottom:
                            ReceiptDesignConstants.receiptSectionMarginBottom),
                    decoration: const BoxDecoration(
                      border: Border(
                        bottom: BorderSide(
                          width: ReceiptDesignConstants.borderWidth2,
                          color: ReceiptDesignConstants.colorBlack,
                        ),
                      ),
                    ),
                    child: Text(
                      'المبلغ',
                      style: ReceiptDesignConstants.getTextStyle(
                        fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                        fontWeight: ReceiptDesignConstants.fontWeightBold,
                      ),
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.only(
                        top: ReceiptDesignConstants.spacing2),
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
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              'المبلغ:',
                              style: ReceiptDesignConstants.getTextStyle(
                                fontSize:
                                    ReceiptDesignConstants.fontSizeBodyMobile,
                                fontWeight:
                                    ReceiptDesignConstants.fontWeightBold,
                              ),
                            ),
                            Text(
                              _formatCurrency(receipt.amount),
                              style: ReceiptDesignConstants.getTextStyle(
                                fontSize: ReceiptDesignConstants.fontSize16,
                                fontWeight:
                                    ReceiptDesignConstants.fontWeightBold,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: ReceiptDesignConstants.spacing1),
                        Align(
                          alignment: Alignment.centerRight,
                          child: Text(
                            'فقط ${ArabicNumberConverter.numberToArabicWords(receipt.amount.toInt())} دينار عراقي لا غير',
                            style: ReceiptDesignConstants.getTextStyle(
                              fontSize:
                                  ReceiptDesignConstants.fontSizeBodyMobile,
                              fontWeight:
                                  ReceiptDesignConstants.fontWeightMedium,
                            ),
                            textAlign: TextAlign.right,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            // Review Notes - matches HTML structure (only if present)
            if (receipt.reviewNotes != null)
              Container(
                margin: const EdgeInsets.only(
                    bottom: ReceiptDesignConstants.receiptSectionMarginBottom),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.only(
                          bottom: ReceiptDesignConstants
                              .receiptSectionPaddingBottom),
                      margin: const EdgeInsets.only(
                          bottom: ReceiptDesignConstants
                              .receiptSectionMarginBottom),
                      decoration: const BoxDecoration(
                        border: Border(
                          bottom: BorderSide(
                            width: ReceiptDesignConstants.borderWidth1,
                            color: ReceiptDesignConstants.colorBlack,
                          ),
                        ),
                      ),
                      child: Text(
                        'ملاحظات المراجعة',
                        style: ReceiptDesignConstants.getTextStyle(
                          fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                          fontWeight: ReceiptDesignConstants.fontWeightBold,
                        ),
                      ),
                    ),
                    Text(
                      receipt.reviewNotes!,
                      style: ReceiptDesignConstants.getTextStyle(
                        fontSize: ReceiptDesignConstants.fontSizeBodyMobile,
                      ),
                    ),
                  ],
                ),
              ),

            // Receipt Image - matches HTML structure

            // Footer - matches HTML structure exactly
            Container(
              margin: const EdgeInsets.only(
                  top: ReceiptDesignConstants.receiptFooterMarginTop),
              padding: const EdgeInsets.only(
                  top: ReceiptDesignConstants.receiptFooterPaddingTop),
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
                    '$receiptNumber | ${_formatDate(receipt.issuedDate)}',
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
