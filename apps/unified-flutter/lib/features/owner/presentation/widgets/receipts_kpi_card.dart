import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'dart:io' show Platform;
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';

/// KPI card for receipts showing total payments/expenses and owner share
class ReceiptsKpiCard extends StatelessWidget {
  final double totalAmount;
  final double totalOwnerShare;
  final Color primaryColor;
  final String totalLabel;
  final String ownerShareLabel;
  final int receiptCount;

  const ReceiptsKpiCard({
    super.key,
    required this.totalAmount,
    required this.totalOwnerShare,
    required this.primaryColor,
    required this.totalLabel,
    required this.ownerShareLabel,
    this.receiptCount = 0,
  });

  String _formatNumber(double amount) {
    final formatter = NumberFormat.currency(
      symbol: '',
      decimalDigits: 0,
      locale: 'ar_IQ',
    );
    return formatter.format(amount);
  }

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final cardPadding = isIOS ? 20.0 : 18.0;
    final borderRadius = isIOS ? 16.0 : 14.0;
    final iconSize = isIOS ? 56.0 : 52.0;
    final iconInnerSize = isIOS ? 28.0 : 26.0;
    final largeAmountSize = isIOS ? 32.0 : 28.0;
    final shareTextSize = isIOS ? 16.0 : 14.0;
    final labelFontSize = isIOS ? 14.0 : 13.0;
    final countFontSize = isIOS ? 12.0 : 11.0;

    return Container(
      margin: EdgeInsets.only(
        bottom: isIOS ? 16 : 14,
      ),
      decoration: BoxDecoration(
        color: primaryColor,
        borderRadius: BorderRadius.circular(borderRadius),
      ),
      child: Padding(
        padding: EdgeInsets.all(cardPadding),
        child: Row(
          children: [
            // Content section (expanded)
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  // Label
                  Text(
                    totalLabel,
                    style: TextStyle(
                      fontSize: labelFontSize,
                      color: Colors.white,
                      fontWeight: FontWeight.w600,
                      height: 1.2,
                    ),
                  ),
                  const SizedBox(height: 8),
                  // Large amount in white
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    textBaseline: TextBaseline.alphabetic,
                    children: [
                      Flexible(
                        child: Text(
                          _formatNumber(totalAmount),
                          style: TextStyle(
                            fontSize: largeAmountSize,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                            height: 1.0,
                            letterSpacing: -0.5,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        'د.ع',
                        style: TextStyle(
                          fontSize: largeAmountSize * 0.6,
                          fontWeight: FontWeight.w600,
                          color: Colors.white,
                          height: 1.0,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  // Owner share in white
                  Text(
                    '$ownerShareLabel: ${_formatNumber(totalOwnerShare)} د.ع',
                    style: TextStyle(
                      fontSize: shareTextSize,
                      fontWeight: FontWeight.w500,
                      color: Colors.white,
                      height: 1.2,
                    ),
                  ),
                  if (receiptCount > 0) ...[
                    const SizedBox(height: 4),
                    // Receipt count in white
                    Text(
                      '$receiptCount إيصال إيجار',
                      style: TextStyle(
                        fontSize: countFontSize,
                        fontWeight: FontWeight.w400,
                        color: Colors.white,
                        height: 1.2,
                      ),
                    ),
                  ],
                ],
              ),
            ),
            SizedBox(width: isIOS ? 16 : 14),
            // Green square icon container on the right (RTL)
            Container(
              width: iconSize,
              height: iconSize,
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.2),
                borderRadius: BorderRadius.circular(isIOS ? 12 : 10),
              ),
              child: Center(
                child: AppIconWidget(
                  AppIcon.money,
                  color: Colors.white,
                  size: iconInnerSize,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
