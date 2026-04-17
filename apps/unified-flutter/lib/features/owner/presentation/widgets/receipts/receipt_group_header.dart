import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/core/theme/app_finance_text_styles.dart';
import 'package:almalakya_mobile/core/theme/app_layout.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';

/// Date header component for grouped receipts
class ReceiptGroupHeader extends StatelessWidget {
  final DateTime date;
  final int count;

  const ReceiptGroupHeader({
    super.key,
    required this.date,
    required this.count,
  });

  String _formatDateHeader() {
    return '${date.day} ${DateFormatter.arabicMonths[date.month - 1]} ${date.year}';
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: EdgeInsets.only(
        top: AppSpacing.xl,
        bottom: AppSpacing.md,
      ),
      child: Row(
        textDirection: TextDirection.rtl,
        children: [
          AppIconWidget(
            AppIcon.calendar,
            color: AppColors.lightTextSecondary,
            size: 16,
          ),
          SizedBox(width: AppSpacing.sm),
          Text(
            '${_formatDateHeader()} ($count)',
            style: AppFinanceTextStyles.titleSmall.copyWith(
              color: AppColors.lightTextSecondary,
            ),
          ),
        ],
      ),
    );
  }
}
