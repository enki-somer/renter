import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'dart:io' show Platform;
import '../../../domain/models/owner_receipt.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';
import '../../screens/receipt_view_screen.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';

/// Receipt card widget matching the design specification
class CollectionReceiptCard extends StatelessWidget {
  final OwnerReceipt receipt;
  final Color primaryColor;

  const CollectionReceiptCard({
    super.key,
    required this.receipt,
    this.primaryColor = AppColors.accentEmeraldLight,
  });

  String _formatCurrency(double amount) {
    final formatter = NumberFormat.currency(
      symbol: 'د.ع',
      decimalDigits: 0,
      locale: 'ar_IQ',
    );
    return formatter.format(amount);
  }

  String _formatDateTime(String dateStr) {
    try {
      final date = DateTime.parse(dateStr);
      // Format as Arabic numerals: "٣١/١٢/٢٠٢٥ ١٤:٢١"
      final day = date.day.toString();
      final month = date.month.toString();
      final year = date.year.toString();
      final hour = date.hour.toString().padLeft(2, '0');
      final minute = date.minute.toString().padLeft(2, '0');
      return '$day/$month/$year $hour:$minute';
    } catch (e) {
      return dateStr;
    }
  }

  double? _calculatePercentage() {
    if (receipt.isWaiver == true || receipt.isDocumentationOnly == true) return null;
    if (receipt.amount == 0 || receipt.ownerShare == null) return null;
    return (receipt.ownerShare! / receipt.amount) * 100;
  }

  void _handlePrint(BuildContext context) async {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (context) => ReceiptViewScreen(
          receiptType: 'collection',
          receipt: receipt,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final cardPadding = isIOS ? 16.0 : 14.0;
    final borderRadius = isIOS ? 12.0 : 10.0;
    final amountSize = isIOS ? 24.0 : 22.0;
    final shareTextSize = isIOS ? 14.0 : 13.0;
    final detailTextSize = isIOS ? 13.0 : 12.0;
    final iconSize = isIOS ? 18.0 : 16.0;

    final rentAmount = receipt.receiptData?.rentAmount ?? receipt.amount;
    final servicesFee = receipt.receiptData?.servicesFee ?? 0.0;
    final totalAmount = rentAmount + servicesFee;
    final percentage = _calculatePercentage();

    return Card(
      margin: EdgeInsets.only(bottom: isIOS ? 12 : 10),
      color: AppColors.logoContainerBackground,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(borderRadius),
      ),
      child: InkWell(
        onTap: () {
          Navigator.of(context).push(
            MaterialPageRoute(
              builder: (context) => ReceiptViewScreen(
                receiptType: 'collection',
                receipt: receipt,
              ),
            ),
          );
        },
        borderRadius: BorderRadius.circular(borderRadius),
        child: Padding(
          padding: EdgeInsets.all(cardPadding),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Right side: Receipt details (RTL: right side first)
              Expanded(
                flex: 3,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Receipt number with icon
                    Row(
                      children: [
                        AppIconWidget(
                          AppIcon.money,
                          color: primaryColor,
                          size: iconSize,
                        ),
                        const SizedBox(width: 6),
                        Expanded(
                          child: Text(
                            'إيصال رقم: ${receipt.receiptNumber}',
                            style: TextStyle(
                              fontSize: detailTextSize,
                              fontWeight: FontWeight.w600,
                              color: AppColors.lightTextPrimary,
                              height: 1.2,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    // Time and date
                    Text(
                      _formatDateTime(receipt.issuedDate),
                      style: TextStyle(
                        fontSize: detailTextSize * 0.9,
                        fontWeight: FontWeight.w400,
                        color: AppColors.lightTextSecondary,
                        height: 1.2,
                      ),
                    ),
                    const SizedBox(height: 12),
                    // Details list with icons
                    if (receipt.buildingNameAr != null)
                      _buildDetailRow(
                        icon: AppIcon.person,
                        text: receipt.buildingNameAr!,
                        iconSize: iconSize,
                        textSize: detailTextSize,
                      ),
                    if (receipt.unitNumber != null) ...[
                      const SizedBox(height: 6),
                      _buildDetailRow(
                        icon: AppIcon.unit,
                        text: 'الوحدة ${receipt.unitNumber}',
                        iconSize: iconSize,
                        textSize: detailTextSize,
                      ),
                    ],
                    if (receipt.renterName != null) ...[
                      const SizedBox(height: 6),
                      _buildDetailRow(
                        icon: AppIcon.person,
                        text: 'المستأجر: ${receipt.renterName}',
                        iconSize: iconSize,
                        textSize: detailTextSize,
                      ),
                    ],
                    if (receipt.collectorNameAr != null || receipt.collectorName != null) ...[
                      const SizedBox(height: 6),
                      _buildDetailRow(
                        icon: AppIcon.collector,
                        text: 'المحصل: ${receipt.collectorNameAr ?? receipt.collectorName ?? ''}',
                        iconSize: iconSize,
                        textSize: detailTextSize,
                      ),
                    ],
                    if (rentAmount > 0) ...[
                      const SizedBox(height: 6),
                      Text(
                        'الإيجار: ${_formatCurrency(rentAmount)}',
                        style: TextStyle(
                          fontSize: detailTextSize,
                          fontWeight: FontWeight.w400,
                          color: AppColors.lightTextSecondary,
                          height: 1.2,
                        ),
                      ),
                    ],
                    if (servicesFee > 0) ...[
                      const SizedBox(height: 6),
                      Text(
                        'رسوم الخدمات: ${_formatCurrency(servicesFee)}',
                        style: TextStyle(
                          fontSize: detailTextSize,
                          fontWeight: FontWeight.w400,
                          color: AppColors.lightTextSecondary,
                          height: 1.2,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              SizedBox(width: isIOS ? 16 : 14),
              // Left side: Amount, share, print button (RTL: left side)
              Expanded(
                flex: 2,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Large amount in green
                    Text(
                      _formatCurrency(totalAmount),
                      style: TextStyle(
                        fontSize: amountSize,
                        fontWeight: FontWeight.bold,
                        color: primaryColor,
                        height: 1.0,
                        letterSpacing: -0.5,
                      ),
                    ),
                    const SizedBox(height: 8),
                    if (receipt.isWaiver == true)
                      Text(
                        'إعفاء — لا تحصيل لحصتك',
                        style: TextStyle(
                          fontSize: shareTextSize,
                          fontWeight: FontWeight.w500,
                          color: AppColors.lightTextSecondary,
                          height: 1.2,
                        ),
                      )
                    else if (receipt.isDocumentationOnly == true)
                      Text(
                        'توثيق إيصال (مرجعي)',
                        style: TextStyle(
                          fontSize: shareTextSize,
                          fontWeight: FontWeight.w500,
                          color: AppColors.lightTextSecondary,
                          height: 1.2,
                        ),
                      )
                    else if (receipt.ownerShare != null) ...[
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Flexible(
                            child: Text(
                              'حصتي: ${_formatCurrency(receipt.ownerShare!)}',
                              style: TextStyle(
                                fontSize: shareTextSize,
                                fontWeight: FontWeight.w500,
                                color: AppColors.lightTextPrimary,
                                height: 1.2,
                              ),
                            ),
                          ),
                          if (percentage != null) ...[
                            const SizedBox(width: 4),
                            Text(
                              '(${percentage.toStringAsFixed(2)}%)',
                              style: TextStyle(
                                fontSize: shareTextSize * 0.85,
                                fontWeight: FontWeight.w400,
                                color: AppColors.lightTextPrimary,
                                height: 1.2,
                              ),
                            ),
                          ],
                        ],
                      ),
                    ],
                    SizedBox(height: isIOS ? 16 : 14),
                    // Print button
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                        onPressed: () => _handlePrint(context),
                        icon: AppIconWidget(
                          AppIcon.print,
                          color: Colors.white,
                          size: iconSize,
                        ),
                        label: Text(
                          'طباعة',
                          style: TextStyle(
                            fontSize: detailTextSize,
                            fontWeight: FontWeight.w600,
                            color: Colors.white,
                          ),
                        ),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: primaryColor,
                          padding: EdgeInsets.symmetric(
                            horizontal: isIOS ? 12 : 10,
                            vertical: isIOS ? 10 : 8,
                          ),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(isIOS ? 8 : 6),
                          ),
                          elevation: 0,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildDetailRow({
    required AppIcon icon,
    required String text,
    required double iconSize,
    required double textSize,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        AppIconWidget(
          icon,
          color: AppColors.lightTextSecondary,
          size: iconSize,
        ),
        const SizedBox(width: 6),
        Expanded(
          child: Text(
            text,
            style: TextStyle(
              fontSize: textSize,
              fontWeight: FontWeight.w400,
              color: AppColors.lightTextSecondary,
              height: 1.2,
            ),
          ),
        ),
      ],
    );
  }
}
