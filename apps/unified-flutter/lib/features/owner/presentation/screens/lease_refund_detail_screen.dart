import 'package:flutter/material.dart';
import 'package:intl/intl.dart' hide TextDirection;
import 'package:almalakya_mobile/core/theme/owner_ui.dart';
import 'package:almalakya_mobile/features/owner/domain/models/lease_cancellation_refund_item.dart';
import 'receipt_view_screen.dart';

class LeaseRefundDeductionDetailScreen extends StatelessWidget {
  final LeaseCancellationRefundItem item;

  const LeaseRefundDeductionDetailScreen({super.key, required this.item});

  String _fmt(double amount) => formatIqdValue(amount);

  String _formatDate(String? iso) {
    if (iso == null || iso.isEmpty) return '—';
    try {
      return DateFormat.yMMMMd('ar').format(DateTime.parse(iso));
    } catch (_) {
      return iso;
    }
  }

  void _openReceipt(BuildContext context) {
    Navigator.of(context).push<void>(
      MaterialPageRoute<void>(
        builder: (context) => ReceiptViewScreen(
          receiptType: 'lease_cancellation',
          leaseCancellationRefund: item,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final renterName = item.renterName ?? '';
    final unitNumber = item.unitNumber ?? '';
    final buildingName = item.buildingNameAr ?? '';

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: AppColors.lightBackground,
        appBar: AppBar(
          backgroundColor: AppColors.lightSurface,
          centerTitle: true,
          automaticallyImplyLeading: false,
          title: const Text(
            'فسخ عقد — تفاصيل الخصم',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          actions: [
            IconButton(
              tooltip: 'رجوع',
              onPressed: () => Navigator.of(context).maybePop(),
              icon: Directionality(
                textDirection: TextDirection.ltr,
                child: Icon(
                  Icons.arrow_back_rounded,
                  color: AppColors.lightTextPrimary,
                  size: 24,
                ),
              ),
            ),
          ],
        ),
        body: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    colors: AppOwnerExtensions.expensesGradientColors,
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Column(
                  children: [
                    const Icon(Icons.cancel_outlined, color: Colors.white, size: 40),
                    const SizedBox(height: 12),
                    const Text(
                      'تم فسخ عقد',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'وحدة $unitNumber — $renterName',
                      style: TextStyle(
                        color: Colors.white.withOpacity(0.85),
                        fontSize: 14,
                      ),
                    ),
                    if (buildingName.isNotEmpty) ...[
                      const SizedBox(height: 2),
                      Text(
                        buildingName,
                        style: TextStyle(
                          color: Colors.white.withOpacity(0.7),
                          fontSize: 13,
                        ),
                      ),
                    ],
                    const SizedBox(height: 8),
                    Text(
                      'تاريخ الفسخ: ${_formatDate(item.cancellationDate)}',
                      style: TextStyle(
                        color: Colors.white.withOpacity(0.9),
                        fontSize: 13,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              _buildCard(
                title: 'المبلغ المخصوم من حصتك',
                child: Column(
                  children: [
                    Text(
                      '${_fmt(item.ownerShareDeducted)} د.ع',
                      style: TextStyle(
                        color: AppColors.accentExpense,
                        fontSize: 28,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'نسبة حصتك: ${item.sharePercentage.toStringAsFixed(1)}%',
                      style: TextStyle(
                        color: AppColors.lightTextSecondary,
                        fontSize: 13,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              _buildCard(
                title: 'تفاصيل المبلغ المسترد للمستأجر',
                child: Column(
                  children: [
                    if (item.rentRefundAmount > 0)
                      _buildRow('إيجار مسترد', '${_fmt(item.rentRefundAmount)} د.ع'),
                    if (item.servicesRefundAmount > 0)
                      _buildRow('رسوم خدمات مستردة',
                          '${_fmt(item.servicesRefundAmount)} د.ع'),
                    if (item.insuranceRefundAmount > 0)
                      _buildRow('تأمين مسترد', '${_fmt(item.insuranceRefundAmount)} د.ع'),
                    const Divider(height: 16),
                    _buildRow(
                      'إجمالي المبلغ المسترد',
                      '${_fmt(item.totalRefundAmount)} د.ع',
                      bold: true,
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              _buildCard(
                title: 'معلومات الفترة',
                child: Column(
                  children: [
                    _buildRow('أيام الاستخدام',
                        item.daysUsed != null ? '${item.daysUsed} يوم' : '—'),
                    _buildRow('الأيام المتبقية',
                        item.daysRemaining != null ? '${item.daysRemaining} يوم' : '—'),
                    if (item.totalPeriodDays != null)
                      _buildRow('إجمالي أيام الفترة', '${item.totalPeriodDays} يوم'),
                    _buildRow('إيجار الفترة', '${_fmt(item.periodRentAmount)} د.ع'),
                    _buildRow('رسوم خدمات الفترة', '${_fmt(item.periodServicesFee)} د.ع'),
                    _buildRow('تأمين الفترة', '${_fmt(item.periodInsuranceAmount)} د.ع'),
                  ],
                ),
              ),
              if (item.advanceSettlementsReversed &&
                  item.reversedSettlementTotal > 0) ...[
                const SizedBox(height: 12),
                _buildCard(
                  title: 'تسويات سلف ملغاة',
                  child: Text(
                    '${_fmt(item.reversedSettlementTotal)} د.ع',
                    style: TextStyle(
                      color: AppColors.lightTextPrimary,
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
              const SizedBox(height: 12),
              _buildCard(
                title: 'سبب الخصم',
                child: Text(
                  'تم فسخ عقد المستأجر "$renterName" في الوحدة $unitNumber. '
                  'المبلغ المسترد يُخصم من حصة المالك من المجموعات بنفس نسبة المساحة المملوكة.',
                  style: TextStyle(
                    color: AppColors.lightTextSecondary,
                    fontSize: 13,
                    height: 1.6,
                  ),
                ),
              ),
              if (item.notes != null && item.notes!.isNotEmpty) ...[
                const SizedBox(height: 12),
                _buildCard(
                  title: 'ملاحظات',
                  child: Text(
                    item.notes!,
                    style: TextStyle(
                      color: AppColors.lightTextPrimary,
                      fontSize: 14,
                      height: 1.5,
                    ),
                  ),
                ),
              ],
              if (item.receiptNumber != null && item.receiptNumber!.isNotEmpty) ...[
                const SizedBox(height: 12),
                _buildCard(
                  title: 'رقم الإيصال',
                  child: Text(
                    item.receiptNumber!,
                    style: TextStyle(
                      color: AppColors.lightTextPrimary,
                      fontSize: 15,
                      fontFamily: 'monospace',
                    ),
                  ),
                ),
              ],
              if (item.receiptId != null ||
                  (item.receiptNumber != null && item.receiptNumber!.isNotEmpty)) ...[
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: () => _openReceipt(context),
                    icon: const Icon(Icons.receipt_long_rounded),
                    label: const Text('عرض الإيصال'),
                    style: FilledButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 14),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildCard({required String title, required Widget child}) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.lightSurface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.lightDivider.withOpacity(0.5)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: TextStyle(
              color: AppColors.lightTextHint,
              fontSize: 13,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 12),
          child,
        ],
      ),
    );
  }

  Widget _buildRow(String label, String value, {bool bold = false}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: TextStyle(
              color: AppColors.lightTextSecondary,
              fontSize: 14,
              fontWeight: bold ? FontWeight.bold : FontWeight.normal,
            ),
          ),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.left,
              style: TextStyle(
                color: bold ? AppColors.accentExpense : AppColors.lightTextPrimary,
                fontSize: 14,
                fontWeight: bold ? FontWeight.bold : FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
