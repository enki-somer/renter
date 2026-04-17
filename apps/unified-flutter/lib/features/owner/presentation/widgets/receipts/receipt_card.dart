import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/core/theme/app_layout.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';
import 'package:almalakya_mobile/shared/widgets/primary_button.dart';
import '../../../domain/models/owner_receipt.dart';
import '../owner_tab_design.dart';

/// Collection receipt card — expense-tab styling (border, shadow, accent).
class ReceiptCard extends StatelessWidget {
  final OwnerReceipt receipt;
  final int index;
  final VoidCallback onPrint;
  final VoidCallback onDetails;
  final Color accentColor;

  const ReceiptCard({
    super.key,
    required this.receipt,
    this.index = 0,
    required this.onPrint,
    required this.onDetails,
    this.accentColor = OwnerTabDesign.accentReceipts,
  });

  String _formatCurrency(double amount) {
    final formatter = NumberFormat.currency(
      symbol: '',
      decimalDigits: 0,
      locale: 'ar_IQ',
    );
    return formatter.format(amount);
  }

  String _formatDateTime(String dateStr) {
    try {
      final date = DateTime.parse(dateStr);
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
    if (receipt.isWaiver == true || receipt.isDocumentationOnly == true) {
      return null;
    }
    if (receipt.amount == 0 || receipt.ownerShare == null) return null;
    return (receipt.ownerShare! / receipt.amount) * 100;
  }

  @override
  Widget build(BuildContext context) {
    final rentAmount = receipt.receiptData?.rentAmount ?? receipt.amount;
    final servicesFee = receipt.receiptData?.servicesFee ?? 0.0;
    final totalAmount = rentAmount + servicesFee;
    final percentage = _calculatePercentage();

    return Padding(
      padding: const EdgeInsets.only(bottom: OwnerTabDesign.md),
      child: Material(
        color: OwnerTabDesign.surface,
        borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
        child: Container(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
            border: Border.all(color: OwnerTabDesign.divider),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.04),
                blurRadius: 6,
                offset: const Offset(0, 2),
              ),
            ],
          ),
          child: Padding(
            padding: const EdgeInsets.all(OwnerTabDesign.md),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.end,
                          textBaseline: TextBaseline.alphabetic,
                          children: [
                            Text(
                              _formatCurrency(totalAmount),
                              style: ownerTabCairo(
                                size: 18,
                                weight: FontWeight.w700,
                                color: accentColor,
                              ),
                            ),
                            const SizedBox(width: 4),
                            Text(
                              'د.ع',
                              style: ownerTabCairo(
                                size: 12,
                                weight: FontWeight.w600,
                                color: accentColor,
                              ),
                            ),
                          ],
                        ),
                        if (receipt.isWaiver == true) ...[
                          const SizedBox(height: OwnerTabDesign.xs),
                          Text(
                            'إعفاء — لا تحصيل لحصتك',
                            style: ownerTabTajawal(
                              size: 11,
                              color: OwnerTabDesign.secondText,
                            ),
                          ),
                        ] else if (receipt.isDocumentationOnly == true) ...[
                          const SizedBox(height: OwnerTabDesign.xs),
                          Text(
                            'توثيق إيصال (مرجعي)',
                            style: ownerTabTajawal(
                              size: 11,
                              color: OwnerTabDesign.secondText,
                            ),
                          ),
                        ] else if (receipt.ownerShare != null) ...[
                          const SizedBox(height: OwnerTabDesign.xs),
                          Row(
                            children: [
                              Text(
                                'حصتي: ${_formatCurrency(receipt.ownerShare!)} د.ع',
                                style: ownerTabTajawal(
                                  size: 11,
                                  color: OwnerTabDesign.secondText,
                                ),
                              ),
                              if (percentage != null) ...[
                                const SizedBox(width: OwnerTabDesign.xs),
                                Text(
                                  '(${percentage.toStringAsFixed(1)}%)',
                                  style: ownerTabTajawal(
                                    size: 11,
                                    color: OwnerTabDesign.secondText,
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ],
                      ],
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: OwnerTabDesign.sm,
                        vertical: OwnerTabDesign.xs,
                      ),
                      decoration: BoxDecoration(
                        color: accentColor.withOpacity(0.08),
                        borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
                        border: Border.all(color: accentColor.withOpacity(0.25)),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            Icons.receipt_long_outlined,
                            size: 13,
                            color: accentColor,
                          ),
                          const SizedBox(width: 4),
                          ConstrainedBox(
                            constraints: const BoxConstraints(maxWidth: 160),
                            child: Text(
                              'إيصال ${receipt.receiptNumber}',
                              style: ownerTabTajawal(
                                size: 11,
                                weight: FontWeight.w600,
                                color: accentColor,
                              ),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: OwnerTabDesign.sm),
                Align(
                  alignment: Alignment.centerLeft,
                  child: Text(
                    _formatDateTime(receipt.issuedDate),
                    style: ownerTabTajawal(size: 11, color: OwnerTabDesign.secondText),
                  ),
                ),
                if (receipt.buildingNameAr != null ||
                    receipt.unitNumber != null ||
                    receipt.renterName != null ||
                    receipt.collectorNameAr != null ||
                    receipt.collectorName != null) ...[
                  const SizedBox(height: OwnerTabDesign.md),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(AppSpacing.md),
                    decoration: BoxDecoration(
                      color: AppColors.lightSurface,
                      borderRadius: BorderRadius.circular(AppRadius.sm),
                      border: Border.all(color: OwnerTabDesign.divider.withOpacity(0.6)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (receipt.buildingNameAr != null)
                          _buildDetailRow(
                            icon: AppIcon.building,
                            text: receipt.buildingNameAr!,
                          ),
                        if (receipt.unitNumber != null) ...[
                          SizedBox(height: AppSpacing.sm),
                          _buildDetailRow(
                            icon: AppIcon.unit,
                            text: 'الوحدة ${receipt.unitNumber}',
                          ),
                        ],
                        if (receipt.renterName != null) ...[
                          SizedBox(height: AppSpacing.sm),
                          _buildDetailRow(
                            icon: AppIcon.person,
                            text: 'المستأجر: ${receipt.renterName}',
                          ),
                        ],
                        if (receipt.collectorNameAr != null ||
                            receipt.collectorName != null) ...[
                          SizedBox(height: AppSpacing.sm),
                          _buildDetailRow(
                            icon: AppIcon.collector,
                            text:
                                'المحصل: ${receipt.collectorNameAr ?? receipt.collectorName ?? ''}',
                          ),
                        ],
                        if (rentAmount > 0) ...[
                          SizedBox(height: AppSpacing.sm),
                          _buildDetailRow(
                            icon: AppIcon.money,
                            text: 'الإيجار: ${_formatCurrency(rentAmount)} د.ع',
                            showIcon: false,
                          ),
                        ],
                        if (servicesFee > 0) ...[
                          SizedBox(height: AppSpacing.sm),
                          _buildDetailRow(
                            icon: AppIcon.money,
                            text: 'رسوم الخدمات: ${_formatCurrency(servicesFee)} د.ع',
                            showIcon: false,
                          ),
                        ],
                      ],
                    ),
                  ),
                ],
                const SizedBox(height: OwnerTabDesign.md),
                Row(
                  children: [
                    Expanded(
                      child: PrimaryButton(
                        label: 'طباعة',
                        onPressed: onPrint,
                        icon: AppIconWidget(
                          AppIcon.print,
                          color: AppColors.white,
                          size: 16,
                        ),
                      ),
                    ),
                    SizedBox(width: AppSpacing.md),
                    Expanded(
                      child: PrimaryButton(
                        label: 'التفاصيل',
                        onPressed: onDetails,
                        isOutlined: true,
                        backgroundColor: accentColor,
                        textColor: accentColor,
                        icon: AppIconWidget(
                          AppIcon.info,
                          color: accentColor,
                          size: 16,
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    )
        .animate()
        .fadeIn(delay: (100 * index).ms, duration: 400.ms)
        .slideY(begin: 0.08, end: 0, delay: (100 * index).ms, duration: 400.ms);
  }

  Widget _buildDetailRow({
    required AppIcon icon,
    required String text,
    bool showIcon = true,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (showIcon) ...[
          AppIconWidget(
            icon,
            color: OwnerTabDesign.secondText,
            size: 16,
          ),
          SizedBox(width: AppSpacing.sm),
        ],
        Expanded(
          child: Text(
            text,
            style: ownerTabTajawal(size: 12, color: OwnerTabDesign.primaryText),
          ),
        ),
      ],
    );
  }
}
