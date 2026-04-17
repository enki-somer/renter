import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';
import 'package:almalakya_mobile/features/tenant/data/models/tenant_payment_history.dart';
import 'dart:ui' as ui show TextDirection;

class PaymentCard extends StatelessWidget {
  final PaymentItem payment;
  final VoidCallback onTap;

  const PaymentCard({
    super.key,
    required this.payment,
    required this.onTap,
  });

  String _formatAmount(double amount) {
    return amount.toStringAsFixed(0).replaceAllMapped(
          RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
          (Match m) => '${m[1]},',
        );
  }

  String _formatDateWithTime(String? dateStr) {
    if (dateStr == null || dateStr.isEmpty) return '';
    try {
      final date = DateTime.parse(dateStr);
      final day = date.day;
      final month = DateFormatter.arabicMonths[date.month - 1];
      final hours = date.hour;
      final minutes = date.minute;
      final ampm = hours >= 12 ? 'م' : 'ص';
      final displayHours = hours % 12 == 0 ? 12 : hours % 12;
      final displayMinutes = minutes.toString().padLeft(2, '0');
      return '$day $month - $displayHours:$displayMinutes $ampm';
    } catch (e) {
      return dateStr;
    }
  }

  String _formatDate(String? dateStr) {
    if (dateStr == null || dateStr.isEmpty) return '';
    try {
      final date = DateTime.parse(dateStr);
      final day = date.day;
      final month = DateFormatter.arabicMonths[date.month - 1];
      return '$day $month';
    } catch (e) {
      return dateStr;
    }
  }

  Map<String, dynamic> _getPaymentTypeConfig() {
    final paymentType = payment.receiptData?['payment_type'];

    if (paymentType == 'insurance') {
      return {
        'icon': Icons.shield,
        'label': 'تأمين',
        'bgColor': const Color(0xFF06B6D4).withOpacity(0.1),
        'iconColor': const Color(0xFF06B6D4),
      };
    }

    // Default to rent - format label based on payment details
    String label = 'إيجار';
    if (payment.receiptData?['payment_details'] != null &&
        payment.receiptData!['payment_details'] is List &&
        (payment.receiptData!['payment_details'] as List).isNotEmpty) {
      final firstDetail = (payment.receiptData!['payment_details'] as List)[0];
      if (firstDetail is Map && firstDetail['month_name_ar'] != null) {
        label = 'إيجار شهر ${firstDetail['month_name_ar']}';
      }
    }

    return {
      'icon': Icons.home,
      'label': label,
      'bgColor': const Color(0xFF3B82F6).withOpacity(0.1),
      'iconColor': const Color(0xFF3B82F6),
    };
  }

  Map<String, dynamic> _getStatusConfig() {
    switch (payment.status) {
      case 'paid':
        return {
          'label': 'مدفوع',
          'bgColor': Colors.green[100]!,
          'textColor': Colors.green[700]!,
        };
      case 'partial':
      case 'partial_overdue':
        return {
          'label': 'جزئي',
          'bgColor': Colors.orange[100]!,
          'textColor': Colors.orange[700]!,
        };
      case 'overdue':
        return {
          'label': 'متأخر',
          'bgColor': Colors.red[100]!,
          'textColor': Colors.red[700]!,
        };
      default:
        return {
          'label': 'معلق',
          'bgColor': Colors.grey[100]!,
          'textColor': Colors.grey[700]!,
        };
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isIOS = MobileUIUtils.isIOS;
    final config = _getPaymentTypeConfig();
    final statusConfig = _getStatusConfig();
    final IconData icon = config['icon'] as IconData;
    final String label = config['label'] as String;
    final Color bgColor = config['bgColor'] as Color;
    final Color iconColor = config['iconColor'] as Color;

    final displayAmount =
        payment.paidAmount > 0 ? payment.paidAmount : payment.amount;
    final isPaid = payment.status == 'paid' ||
        payment.status == 'partial' ||
        payment.status == 'partial_overdue';
    final dateText = isPaid && payment.paymentDate != null
        ? _formatDateWithTime(payment.paymentDate)
        : payment.dueDate.isNotEmpty
            ? _formatDate(payment.dueDate)
            : '';

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: GestureDetector(
        onTap: () {
          HapticFeedback.mediumImpact();
          onTap();
        },
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(
              MobileUIUtils.getBorderRadius('lg'),
            ),
            boxShadow: MobileUIUtils.getElevation(1),
            border: isIOS
                ? Border.all(
                    color: theme.dividerColor.withOpacity(0.1),
                    width: 1,
                  )
                : null,
          ),
          child: Row(
            children: [
              // Icon
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: bgColor,
                  shape: BoxShape.circle,
                ),
                child: Icon(
                  icon,
                  color: iconColor,
                  size: 24,
                ),
              ),
              const SizedBox(width: 16),
              // Payment info
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      label,
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: theme.textTheme.titleLarge?.color,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    if (dateText.isNotEmpty) ...[
                      const SizedBox(height: 4),
                      Text(
                        dateText,
                        style: TextStyle(
                          fontSize: 12,
                          color: theme.textTheme.bodySmall?.color,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              // Amount and status
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(
                    '${_formatAmount(displayAmount)} د.ع',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: isPaid
                          ? Colors.green[600]
                          : theme.textTheme.titleLarge?.color,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: statusConfig['bgColor'] as Color,
                      borderRadius: BorderRadius.circular(
                        MobileUIUtils.getBorderRadius('full'),
                      ),
                    ),
                    child: Text(
                      statusConfig['label'] as String,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: statusConfig['textColor'] as Color,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(width: 8),
              Icon(
                Icons.chevron_left,
                color: theme.textTheme.bodySmall?.color,
                size: 20,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
