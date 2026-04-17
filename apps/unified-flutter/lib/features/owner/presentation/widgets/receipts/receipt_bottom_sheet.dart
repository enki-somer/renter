import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/core/theme/app_layout.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';
import '../../../domain/models/owner_receipt.dart';
import '../../screens/receipt_view_screen.dart';

/// Modal bottom sheet for receipt details
/// Replaces navigation to ReceiptViewScreen
class ReceiptBottomSheet extends StatelessWidget {
  final OwnerReceipt receipt;

  const ReceiptBottomSheet({
    super.key,
    required this.receipt,
  });

  static void show(BuildContext context, OwnerReceipt receipt) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => ReceiptBottomSheet(receipt: receipt),
    );
  }

  void _handlePrint(BuildContext context) async {
    // Navigate to full receipt view for printing
    Navigator.of(context).pop();
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (context) => ReceiptViewScreen(
          receiptType: 'collection',
          receipt: receipt,
        ),
      ),
    );
  }

  void _handleViewFull(BuildContext context) {
    Navigator.of(context).pop();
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
    return Container(
      height: MediaQuery.of(context).size.height * 0.85,
      decoration: BoxDecoration(
        color: AppColors.lightSurface,
        borderRadius: BorderRadius.vertical(
          top: Radius.circular(AppRadius.xl),
        ),
      ),
      child: Column(
        children: [
          // Handle bar
          Container(
            margin: EdgeInsets.only(top: AppSpacing.md),
            width: 40,
            height: 4,
            decoration: BoxDecoration(
              color: AppColors.lightTextHint.withValues(alpha: 0.3),
              borderRadius: BorderRadius.circular(2),
            ),
          ),

          // Header
          Padding(
            padding: EdgeInsets.all(AppSpacing.lg),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'تفاصيل الإيصال',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w700,
                    color: AppColors.lightTextPrimary,
                  ),
                ),
                IconButton(
                  onPressed: () => Navigator.of(context).pop(),
                  icon: AppIconWidget(
                    AppIcon.close,
                    color: AppColors.lightTextSecondary,
                    size: 24,
                  ),
                ),
              ],
            ),
          ),

          // Receipt content
          Expanded(
            child: SingleChildScrollView(
              padding: EdgeInsets.symmetric(horizontal: AppSpacing.lg),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Receipt number and date
                  _buildInfoRow('رقم الإيصال', receipt.receiptNumber),
                  SizedBox(height: AppSpacing.md),
                  _buildInfoRow('التاريخ', _formatDate(receipt.issuedDate)),
                  SizedBox(height: AppSpacing.lg),

                  // Building and unit
                  if (receipt.buildingNameAr != null)
                    _buildInfoRow('المبنى', receipt.buildingNameAr!),
                  if (receipt.unitNumber != null) ...[
                    SizedBox(height: AppSpacing.sm),
                    _buildInfoRow('الوحدة', receipt.unitNumber!),
                  ],
                  if (receipt.renterName != null) ...[
                    SizedBox(height: AppSpacing.sm),
                    _buildInfoRow('المستأجر', receipt.renterName!),
                  ],
                  if (receipt.collectorNameAr != null ||
                      receipt.collectorName != null) ...[
                    SizedBox(height: AppSpacing.sm),
                    _buildInfoRow(
                      'المحصل',
                      receipt.collectorNameAr ?? receipt.collectorName ?? '',
                    ),
                  ],
                  SizedBox(height: AppSpacing.lg),

                  // Amount details
                  Container(
                    padding: EdgeInsets.all(AppSpacing.lg),
                    decoration: BoxDecoration(
                      color: AppColors.logoContainerBackground,
                      borderRadius: BorderRadius.circular(AppRadius.md),
                      border: Border.all(
                        color: AppColors.lightDivider.withValues(alpha: 0.3),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'تفاصيل المبلغ',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w600,
                            color: AppColors.lightTextPrimary,
                          ),
                        ),
                        SizedBox(height: AppSpacing.md),
                        if (receipt.receiptData?.rentAmount != null)
                          _buildAmountRow(
                            'مبلغ الإيجار',
                            receipt.receiptData!.rentAmount!,
                          ),
                        if (receipt.receiptData?.servicesFee != null &&
                            receipt.receiptData!.servicesFee! > 0) ...[
                          SizedBox(height: AppSpacing.sm),
                          _buildAmountRow(
                            'رسوم الخدمات',
                            receipt.receiptData!.servicesFee!,
                          ),
                        ],
                        SizedBox(height: AppSpacing.md),
                        Divider(color: AppColors.lightDivider),
                        SizedBox(height: AppSpacing.md),
                        _buildAmountRow(
                          'المبلغ الإجمالي',
                          receipt.amount,
                          isTotal: true,
                        ),
                        if (receipt.isWaiver == true) ...[
                          SizedBox(height: AppSpacing.sm),
                          _buildInfoRow('حصتي', 'إعفاء — لا تحصيل'),
                        ] else if (receipt.isDocumentationOnly == true) ...[
                          SizedBox(height: AppSpacing.sm),
                          _buildInfoRow('حصتي', 'توثيق إيصال (مرجعي)'),
                        ] else if (receipt.ownerShare != null) ...[
                          SizedBox(height: AppSpacing.sm),
                          _buildAmountRow(
                            'حصتي',
                            receipt.ownerShare!,
                            color: AppColors.accentEmerald,
                          ),
                        ],
                      ],
                    ),
                  ),
                  SizedBox(height: AppSpacing.lg),

                  // Payment method
                  if (receipt.paymentMethodAr != null)
                    _buildInfoRow('طريقة الدفع', receipt.paymentMethodAr!),
                  SizedBox(height: AppSpacing.lg),
                ],
              ),
            ),
          ),

          // Action buttons
          Container(
            padding: EdgeInsets.all(AppSpacing.lg),
            decoration: BoxDecoration(
              color: AppColors.lightSurface,
              border: Border(
                top: BorderSide(
                  color: AppColors.lightDivider.withValues(alpha: 0.3),
                  width: 1,
                ),
              ),
            ),
            child: Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => _handlePrint(context),
                    icon: AppIconWidget(
                      AppIcon.print,
                      color: AppColors.accentEmerald,
                      size: 18,
                    ),
                    label: Text(
                      'طباعة',
                      style: TextStyle(color: AppColors.accentEmerald),
                    ),
                    style: OutlinedButton.styleFrom(
                      padding: EdgeInsets.symmetric(vertical: AppSpacing.md),
                      side: BorderSide(color: AppColors.accentEmerald),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(AppRadius.md),
                      ),
                    ),
                  ),
                ),
                SizedBox(width: AppSpacing.md),
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: () => _handleViewFull(context),
                    icon: AppIconWidget(
                      AppIcon.visibility,
                      color: AppColors.white,
                      size: 18,
                    ),
                    label: Text(
                      'عرض كامل',
                      style: TextStyle(color: AppColors.white),
                    ),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.accentEmerald,
                      padding: EdgeInsets.symmetric(vertical: AppSpacing.md),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(AppRadius.md),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: TextStyle(
            fontSize: 14,
            color: AppColors.lightTextSecondary,
          ),
        ),
        Text(
          value,
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: AppColors.lightTextPrimary,
          ),
        ),
      ],
    );
  }

  Widget _buildAmountRow(
    String label,
    double amount, {
    bool isTotal = false,
    Color? color,
  }) {
    final formatter = NumberFormat.currency(
      symbol: 'د.ع',
      decimalDigits: 0,
      locale: 'ar_IQ',
    );
    final effectiveColor =
        color ?? (isTotal ? AppColors.accentEmerald : AppColors.lightTextPrimary);

    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: TextStyle(
            fontSize: isTotal ? 16 : 14,
            fontWeight: isTotal ? FontWeight.w700 : FontWeight.w500,
            color: AppColors.lightTextSecondary,
          ),
        ),
        Text(
          formatter.format(amount),
          style: TextStyle(
            fontSize: isTotal ? 18 : 14,
            fontWeight: FontWeight.bold,
            color: effectiveColor,
          ),
        ),
      ],
    );
  }

  String _formatDate(String dateStr) {
    try {
      final date = DateTime.parse(dateStr);
      return '${date.day}/${date.month}/${date.year} ${date.hour}:${date.minute.toString().padLeft(2, '0')}';
    } catch (e) {
      return dateStr;
    }
  }
}
