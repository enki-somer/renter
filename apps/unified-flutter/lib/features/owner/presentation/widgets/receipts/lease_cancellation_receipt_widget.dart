import 'package:flutter/material.dart';
import 'package:intl/intl.dart' hide TextDirection;
import 'package:almalakya_mobile/core/constants/receipt_design_constants.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/features/owner/domain/models/lease_cancellation_refund_item.dart';

/// Printable lease cancellation refund receipt (aligned with web CancelLeaseReceiptPrint).
class LeaseCancellationReceiptWidget extends StatelessWidget {
  final LeaseCancellationRefundItem item;
  final GlobalKey repaintKey;

  const LeaseCancellationReceiptWidget({
    super.key,
    required this.item,
    required this.repaintKey,
  });

  String _fmt(double n) => formatIqdValue(n);

  String _formatDate(String? iso) {
    if (iso == null || iso.isEmpty) return '—';
    try {
      final d = DateTime.parse(iso);
      return DateFormat.yMMMMd('ar').format(d);
    } catch (_) {
      return iso;
    }
  }

  @override
  Widget build(BuildContext context) {
    final rd = item.receiptData ?? {};
    final buildingName =
        item.buildingNameAr ?? rd['building_name_ar']?.toString() ?? '—';
    final unitNumber = item.unitNumber ?? rd['unit_number']?.toString() ?? '—';
    final renterName = item.renterName ?? rd['renter_name']?.toString() ?? '—';
    final cancelDate = rd['cancellation_date']?.toString() ?? item.cancellationDate;

    return RepaintBoundary(
      key: repaintKey,
      child: Container(
        width: double.infinity,
        color: ReceiptDesignConstants.colorWhite,
        padding: EdgeInsets.all(ReceiptDesignConstants.paddingMobile),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              'إيصال استرداد — فسخ عقد',
              textAlign: TextAlign.center,
              style: ReceiptDesignConstants.getTextStyle(
                fontSize: ReceiptDesignConstants.fontSizeH1Mobile,
                fontWeight: ReceiptDesignConstants.fontWeightBold,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              'LEASE CANCELLATION REFUND RECEIPT',
              textAlign: TextAlign.center,
              style: ReceiptDesignConstants.getTextStyle(
                fontSize: 11,
                color: ReceiptDesignConstants.colorGray600,
              ),
            ),
            if (item.receiptNumber != null && item.receiptNumber!.isNotEmpty) ...[
              const SizedBox(height: 8),
              Center(
                child: Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: ReceiptDesignConstants.colorGray100,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    item.receiptNumber!,
                    style: const TextStyle(
                      fontFamily: 'monospace',
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ),
            ],
            const SizedBox(height: 16),
            _row2('المبنى:', buildingName, 'الوحدة:', unitNumber),
            _row2('المستأجر:', renterName, 'تاريخ الفسخ:', _formatDate(cancelDate)),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: ReceiptDesignConstants.colorGray100,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'معلومات الفترة',
                    style: ReceiptDesignConstants.getTextStyle(
                      fontSize: ReceiptDesignConstants.fontSize14,
                      fontWeight: ReceiptDesignConstants.fontWeightSemibold,
                    ),
                  ),
                  const SizedBox(height: 8),
                  _line('أيام الاستخدام',
                      '${item.daysUsed ?? rd['days_used'] ?? '—'} يوم'),
                  _line('الأيام المتبقية',
                      '${item.daysRemaining ?? rd['days_remaining'] ?? '—'} يوم'),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Text(
              'تفاصيل المبلغ المسترد',
              style: ReceiptDesignConstants.getTextStyle(
                fontSize: ReceiptDesignConstants.fontSize14,
                fontWeight: ReceiptDesignConstants.fontWeightBold,
              ),
            ),
            const SizedBox(height: 8),
            if (item.rentRefundAmount > 0)
              _refundRow('الإيجار', item.periodRentAmount, item.rentRefundAmount),
            if (item.servicesRefundAmount > 0)
              _refundRow('رسوم الخدمات', item.periodServicesFee,
                  item.servicesRefundAmount),
            if (item.insuranceRefundAmount > 0)
              _refundRow('التأمين', item.periodInsuranceAmount,
                  item.insuranceRefundAmount),
            const Divider(height: 20),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'الإجمالي المسترد',
                  style: ReceiptDesignConstants.getTextStyle(
                    fontWeight: ReceiptDesignConstants.fontWeightBold,
                    fontSize: ReceiptDesignConstants.fontSize16,
                  ),
                ),
                Text(
                  '${_fmt(item.totalRefundAmount)} د.ع',
                  style: ReceiptDesignConstants.getTextStyle(
                    fontWeight: ReceiptDesignConstants.fontWeightBold,
                    fontSize: ReceiptDesignConstants.fontSize16,
                    color: const Color(0xFFB91C1C),
                  ),
                ),
              ],
            ),
            if (item.advanceSettlementsReversed &&
                item.reversedSettlementTotal > 0) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(0xFFFFFBEB),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'تسويات سلف ملغاة',
                      style: ReceiptDesignConstants.getTextStyle(
                        fontSize: ReceiptDesignConstants.fontSize14,
                        fontWeight: ReceiptDesignConstants.fontWeightSemibold,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'مبلغ التسويات المسترجعة',
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: 12,
                            color: ReceiptDesignConstants.colorGray600,
                          ),
                        ),
                        Text(
                          '${_fmt(item.reversedSettlementTotal)} د.ع',
                          style: ReceiptDesignConstants.getTextStyle(
                            fontSize: ReceiptDesignConstants.fontSize14,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
            if ((item.notes ?? rd['notes']?.toString()) != null &&
                (item.notes ?? rd['notes']?.toString())!.isNotEmpty) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: ReceiptDesignConstants.colorGray100,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'ملاحظات',
                      style: ReceiptDesignConstants.getTextStyle(
                        fontSize: ReceiptDesignConstants.fontSize14,
                        fontWeight: ReceiptDesignConstants.fontWeightSemibold,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      item.notes ?? rd['notes']?.toString() ?? '',
                      style: ReceiptDesignConstants.getTextStyle(fontSize: 12),
                    ),
                  ],
                ),
              ),
            ],
            const SizedBox(height: 24),
            Text(
              'طُبع بتاريخ ${DateFormat.yMMMMd('ar').add_jm().format(DateTime.now())}',
              textAlign: TextAlign.center,
              style: ReceiptDesignConstants.getTextStyle(
                fontSize: 10,
                color: ReceiptDesignConstants.colorGray500,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _row2(String a1, String v1, String a2, String v2) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: RichText(
              text: TextSpan(
                style: ReceiptDesignConstants.getTextStyle(fontSize: 12),
                children: [
                  TextSpan(
                    text: '$a1 ',
                    style: const TextStyle(color: ReceiptDesignConstants.colorGray600),
                  ),
                  TextSpan(
                    text: v1,
                    style: const TextStyle(fontWeight: FontWeight.w600),
                  ),
                ],
              ),
            ),
          ),
          Expanded(
            child: RichText(
              text: TextSpan(
                style: ReceiptDesignConstants.getTextStyle(fontSize: 12),
                children: [
                  TextSpan(
                    text: '$a2 ',
                    style: const TextStyle(color: ReceiptDesignConstants.colorGray600),
                  ),
                  TextSpan(
                    text: v2,
                    style: const TextStyle(fontWeight: FontWeight.w600),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _line(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: ReceiptDesignConstants.getTextStyle(
              fontSize: 12,
              color: ReceiptDesignConstants.colorGray600,
            ),
          ),
          Text(
            value,
            style: ReceiptDesignConstants.getTextStyle(
              fontWeight: FontWeight.w600,
              fontSize: 12,
            ),
          ),
        ],
      ),
    );
  }

  Widget _refundRow(String label, double period, double refunded) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Row(
        children: [
          Expanded(
            flex: 2,
            child: Text(
              label,
              style: ReceiptDesignConstants.getTextStyle(fontSize: 12),
            ),
          ),
          Expanded(
            child: Text(
              '${_fmt(period)} د.ع',
              textAlign: TextAlign.center,
              style: ReceiptDesignConstants.getTextStyle(
                fontSize: 11,
                color: ReceiptDesignConstants.colorGray600,
              ),
            ),
          ),
          Expanded(
            child: Text(
              '${_fmt(refunded)} د.ع',
              textAlign: TextAlign.end,
              style: ReceiptDesignConstants.getTextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: Color(0xFF15803D),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
