import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/owner_providers.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';
import 'package:almalakya_mobile/shared/widgets/empty_state_widget.dart';
import 'package:almalakya_mobile/shared/widgets/shimmer_loading.dart';
import 'package:almalakya_mobile/shared/widgets/top_toast.dart';
import '../../screens/receipt_view_screen.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';
import '../../widgets/receipts_kpi_card.dart';

class ExpensesTab extends ConsumerWidget {
  final int? month;
  final int? year;
  final String? buildingId;

  const ExpensesTab({
    super.key,
    this.month,
    this.year,
    this.buildingId,
  });

  String _formatCurrency(double amount) {
    final formatter = NumberFormat.currency(
      symbol: 'دينار',
      decimalDigits: 0,
      locale: 'ar_IQ',
    );
    return formatter.format(amount);
  }

  String _formatDate(String dateStr) {
    try {
      final date = DateTime.parse(dateStr);
      final formatter = DateFormat('yyyy MMMM d', 'ar');
      return formatter.format(date);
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

  Color _getStatusColor(String? status) {
    switch (status) {
      case 'approved':
        return AppColors.accentEmerald;
      case 'rejected':
        return AppColors.accentExpense;
      case 'pending':
        return AppColors.accentWarning;
      default:
        return AppColors.lightTextHint;
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final receiptsAsync = ref.watch(
      ownerExpenseReceiptsProvider(
        ReceiptsParams(
          month: month,
          year: year,
          buildingId: buildingId,
        ),
      ),
    );

    return receiptsAsync.when(
      data: (receipts) {
        if (receipts.isEmpty) {
          return RefreshIndicator(
            onRefresh: () async {
              ref.invalidate(ownerExpenseReceiptsProvider);
              await ref.read(
                ownerExpenseReceiptsProvider(
                  ReceiptsParams(
                    month: month,
                    year: year,
                    buildingId: buildingId,
                  ),
                ).future,
              );
            },
            child: ListView(
              padding: const EdgeInsets.only(bottom: 100),
              physics: const AlwaysScrollableScrollPhysics(),
              children: const [
                SizedBox(height: 200),
                EmptyStateWidget(
                  title: 'لا توجد إيصالات مصروفات',
                  semanticIcon: AppIcon.expenses,
                ),
              ],
            ),
          );
        }

        // Calculate totals for KPI card
        final totalAmount = receipts.fold<double>(
          0.0,
          (sum, receipt) => sum + receipt.amount,
        );
        final totalOwnerShare = receipts.fold<double>(
          0.0,
          (sum, receipt) => sum + (receipt.ownerShare ?? 0.0),
        );

        return RefreshIndicator(
          onRefresh: () async {
            ref.invalidate(ownerExpenseReceiptsProvider);
            await ref.read(
              ownerExpenseReceiptsProvider(
                ReceiptsParams(
                  month: month,
                  year: year,
                  buildingId: buildingId,
                ),
              ).future,
            );
          },
          child: ListView.builder(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 100),
            physics: const AlwaysScrollableScrollPhysics(),
            itemCount: receipts.length + 1, // +1 for KPI card
            itemBuilder: (context, index) {
              // KPI card at index 0
              if (index == 0) {
                return ReceiptsKpiCard(
                  totalAmount: totalAmount,
                  totalOwnerShare: totalOwnerShare,
                  primaryColor: AppColors.accentExpense,
                  totalLabel: 'إجمالي المصروفات',
                  ownerShareLabel: 'حصة المالك',
                );
              }

              // Receipt cards
              final receipt = receipts[index - 1];
              final isApproved = receipt.status == 'approved';

              return Card(
                margin: const EdgeInsets.only(bottom: 12),
                elevation: 1,
                color: AppColors.logoContainerBackground,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
                child: InkWell(
                  onTap: isApproved
                      ? () {
                          Navigator.of(context).push(
                            MaterialPageRoute(
                              builder: (context) => ReceiptViewScreen(
                                receiptType: 'expense',
                                receipt: receipt,
                              ),
                            ),
                          );
                        }
                      : () {
                          TopToast.show(
                            context,
                            message: 'يمكن عرض الإيصال فقط للمصروفات المعتمدة',
                            icon: AppIcon.info,
                            backgroundColor: AppColors.accentWarning,
                            textColor: AppColors.lightTextPrimary,
                          );
                        },
                  borderRadius: BorderRadius.circular(12),
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Icon
                        Container(
                          width: 48,
                          height: 48,
                          decoration: BoxDecoration(
                            color: AppColors.accentExpense.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: AppIconWidget(
                            AppIcon.receipts,
                            color: AppColors.accentExpense,
                            size: 24,
                          ),
                        ),
                        const SizedBox(width: 12),
                        // Main content
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              // Status badge and amount row
                              Row(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceBetween,
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  // Status badge
                                  if (receipt.status != null)
                                    Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 10,
                                        vertical: 4,
                                      ),
                                      decoration: BoxDecoration(
                                        color: _getStatusColor(receipt.status)
                                            .withOpacity(0.1),
                                        borderRadius: BorderRadius.circular(12),
                                        border: Border.all(
                                          color:
                                              _getStatusColor(receipt.status),
                                          width: 1,
                                        ),
                                      ),
                                      child: Text(
                                        _getStatusLabel(receipt.status),
                                        style: TextStyle(
                                          fontSize: 11,
                                          fontWeight: FontWeight.bold,
                                          color:
                                              _getStatusColor(receipt.status),
                                        ),
                                      ),
                                    ),
                                  // Amount
                                  Column(
                                    crossAxisAlignment: CrossAxisAlignment.end,
                                    children: [
                                      Text(
                                        _formatCurrency(receipt.amount),
                                        style: TextStyle(
                                          fontSize: 18,
                                          fontWeight: FontWeight.bold,
                                          color: AppColors.accentExpense,
                                        ),
                                      ),
                                      if (receipt.ownerShare != null)
                                        Text(
                                          'حصتي: ${_formatCurrency(receipt.ownerShare!)}',
                                          style: TextStyle(
                                            fontSize: 11,
                                            color: AppColors.lightTextSecondary,
                                          ),
                                        ),
                                    ],
                                  ),
                                ],
                              ),
                              const SizedBox(height: 12),
                              // Building
                              if (receipt.buildingNameAr != null)
                                Padding(
                                  padding: const EdgeInsets.only(bottom: 6),
                                  child: Row(
                                    children: [
                                      AppIconWidget(
                                        AppIcon.building,
                                        size: 16,
                                        color: AppColors.lightTextSecondary,
                                      ),
                                      const SizedBox(width: 6),
                                      Expanded(
                                        child: Text(
                                          receipt.buildingNameAr!,
                                          style: TextStyle(
                                            fontSize: 14,
                                            color: AppColors.lightTextPrimary,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              // Collector
                              if (receipt.collectorNameAr != null ||
                                  receipt.collectorName != null)
                                Padding(
                                  padding: const EdgeInsets.only(bottom: 6),
                                  child: Row(
                                    children: [
                                      AppIconWidget(
                                        AppIcon.collector,
                                        size: 16,
                                        color: AppColors.lightTextSecondary,
                                      ),
                                      const SizedBox(width: 6),
                                      Expanded(
                                        child: Text(
                                          receipt.collectorNameAr ??
                                              receipt.collectorName ??
                                              '',
                                          style: TextStyle(
                                            fontSize: 14,
                                            color: AppColors.lightTextPrimary,
                                          ),
                                        ),
                                      ),
                                      if (receipt.collectorPhone != null)
                                        Text(
                                          receipt.collectorPhone!,
                                          style: TextStyle(
                                            fontSize: 12,
                                            color: AppColors.lightTextSecondary,
                                          ),
                                        ),
                                    ],
                                  ),
                                ),
                              // Description
                              if (receipt.descriptionAr != null)
                                Padding(
                                  padding: const EdgeInsets.only(bottom: 6),
                                  child: Text(
                                    receipt.descriptionAr!,
                                    style: TextStyle(
                                      fontSize: 13,
                                      color: AppColors.lightTextSecondary,
                                    ),
                                    maxLines: 2,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                              const SizedBox(height: 4),
                              // Date and owner share
                              Row(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceBetween,
                                children: [
                                  Row(
                                    children: [
                                      AppIconWidget(
                                        AppIcon.date,
                                        size: 14,
                                        color: AppColors.lightTextHint,
                                      ),
                                      const SizedBox(width: 4),
                                      Text(
                                        _formatDate(receipt.issuedDate),
                                        style: TextStyle(
                                          fontSize: 12,
                                          color: AppColors.lightTextSecondary,
                                        ),
                                      ),
                                    ],
                                  ),
                                  if (receipt.ownerShare != null &&
                                      receipt.sharePercentage != null)
                                    Text(
                                      '${receipt.sharePercentage!.toStringAsFixed(1)}%',
                                      style: TextStyle(
                                        fontSize: 12,
                                        color: AppColors.lightTextSecondary,
                                        fontWeight: FontWeight.w500,
                                      ),
                                    ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
        );
      },
      loading: () => ListView.builder(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 100),
        itemCount: 5,
        itemBuilder: (context, index) => ShimmerListTile(
          index: index,
          padding: EdgeInsets.only(bottom: 12),
        ),
      ),
      error: (error, stack) => Center(
        child: Text('خطأ في تحميل المصروفات: $error'),
      ),
    );
  }
}
