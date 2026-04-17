import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:intl/intl.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:share_plus/share_plus.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';
import 'package:almalakya_mobile/features/tenant/data/models/utility_bill.dart';
import 'package:almalakya_mobile/shared/widgets/image_viewer.dart';
import 'package:flutter/services.dart';

class MobileBillDetail extends StatelessWidget {
  final UtilityBill bill;
  final VoidCallback onClose;

  MobileBillDetail({
    super.key,
    required this.bill,
    required this.onClose,
  });

  String _formatDate(String dateStr) {
    try {
      final date = DateTime.parse(dateStr);
      final months = [
        'يناير',
        'فبراير',
        'مارس',
        'أبريل',
        'مايو',
        'يونيو',
        'يوليو',
        'أغسطس',
        'سبتمبر',
        'أكتوبر',
        'نوفمبر',
        'ديسمبر'
      ];
      return '${date.day} ${months[date.month - 1]} ${date.year}';
    } catch (e) {
      return dateStr;
    }
  }

  String _formatIQD(double amount) {
    return NumberFormat('#,##0.00', 'en_US').format(amount);
  }

  Map<String, dynamic> _getBillTypeConfig() {
    switch (bill.billType) {
      case 'electric':
        return {
          'icon': Icons.bolt,
          'label': 'فاتورة كهرباء',
          'color': const Color(0xFF3B82F6),
          'bgColor': const Color(0xFFE3F2FD),
          'iconBg': const Color(0xFFBBDEFB),
        };
      case 'water':
        return {
          'icon': Icons.water_drop,
          'label': 'فاتورة مياه',
          'color': const Color(0xFF06B6D4),
          'bgColor': const Color(0xFFE0F7FA),
          'iconBg': const Color(0xFFB2EBF2),
        };
      case 'combined':
      default:
        return {
          'icon': Icons.build,
          'label': 'فاتورة خدمات',
          'color': const Color(0xFF8B5CF6),
          'bgColor': const Color(0xFFF3E5F5),
          'iconBg': const Color(0xFFE1BEE7),
        };
    }
  }

  Future<void> _shareBill() async {
    final imageUrl = ImageUrlUtils.getImageUrl(bill.imageUrl);
    if (imageUrl == null) return;

    try {
      final config = _getBillTypeConfig();
      final label = config['label'] as String;
      await Share.share(
        'فاتورة $label - ${_formatIQD(bill.amount)} د.ع',
        subject: label,
      );
    } catch (e) {
      // Share failed, ignore
    }
  }

  @override
  Widget build(BuildContext context) {
    final config = _getBillTypeConfig();
    final label = config['label'] as String;
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );

    final imageUrl = ImageUrlUtils.getImageUrl(bill.imageUrl);

    return Scaffold(
          backgroundColor: Colors.grey[50],
          appBar: AppBar(
            backgroundColor: Colors.white,
            elevation: 0,
            leading: IconButton(
              icon: const Icon(Icons.arrow_forward, color: Colors.black87),
              onPressed: () {
                HapticFeedback.mediumImpact();
                onClose();
              },
            ),
            title: Text(
              label,
              style: const TextStyle(
                color: Colors.black87,
                fontWeight: FontWeight.w600,
              ),
            ),
            actions: [
              IconButton(
                icon: const Icon(Icons.share, color: Colors.black87),
                onPressed: () {
                  HapticFeedback.mediumImpact();
                  _shareBill();
                },
              ),
            ],
          ),
          body: SingleChildScrollView(
            padding: EdgeInsets.only(
              left: 16,
              right: 16,
              top: 16,
              bottom: safeArea.bottom + 100,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Status Badge
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: Colors.green[50],
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 8,
                        height: 8,
                        decoration: const BoxDecoration(
                          color: Colors.green,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        'مدفوعة',
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w500,
                          color: Colors.green[700],
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 24),
                // Amount
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.baseline,
                      textBaseline: TextBaseline.alphabetic,
                      children: [
                        Text(
                          _formatIQD(bill.amount),
                          style: const TextStyle(
                            fontSize: 36,
                            fontWeight: FontWeight.bold,
                            color: Colors.black87,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          'د.ع',
                          style: TextStyle(
                            fontSize: 18,
                            color: Colors.grey[600],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Icon(Icons.calendar_today,
                            size: 16, color: Colors.grey[500]),
                        const SizedBox(width: 6),
                        Text(
                          'تاريخ الإصدار: ${_formatDate(bill.createdAt)}',
                          style: TextStyle(
                            fontSize: 14,
                            color: Colors.grey[600],
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                // Bill Image
                if (imageUrl != null)
                  Container(
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(
                          MobileUIUtils.getBorderRadius('md')),
                      border: Border.all(color: Colors.grey[200]!),
                    ),
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'صورة الفاتورة',
                          style: TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w600,
                            color: Colors.black87,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'اضغط لعرض الصورة الكاملة',
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.grey[600],
                          ),
                        ),
                        const SizedBox(height: 12),
                        GestureDetector(
                          onTap: () {
                            if (imageUrl == null) return;
                            HapticFeedback.mediumImpact();
                            Navigator.of(context).push(
                              MaterialPageRoute(
                                builder: (context) => ImageViewer(
                                  imageUrl: imageUrl,
                                  alt: label,
                                  onClose: () => Navigator.of(context).pop(),
                                ),
                              ),
                            );
                          },
                          child: ClipRRect(
                            borderRadius: BorderRadius.circular(
                                MobileUIUtils.getBorderRadius('md')),
                            child: imageUrl != null
                                ? FutureBuilder<Map<String, String>>(
                                    future: ImageUrlUtils.getImageHeaders(),
                                    builder: (context, headersSnapshot) {
                                      // Wait for headers to load before showing image
                                      if (!headersSnapshot.hasData) {
                                        return Container(
                                          height: 200,
                                          color: Colors.grey[200],
                                          child: const Center(
                                            child: CircularProgressIndicator(),
                                          ),
                                        );
                                      }

                                      final headers =
                                          headersSnapshot.data ?? {};
                                      debugPrint(
                                          'CachedNetworkImage headers: $headers');
                                      debugPrint(
                                          'CachedNetworkImage URL: $imageUrl');

                                      return CachedNetworkImage(
                                        imageUrl: imageUrl,
                                        httpHeaders: headers,
                                        fit: BoxFit.contain,
                                        placeholder: (context, url) =>
                                            Container(
                                          height: 200,
                                          color: Colors.grey[200],
                                          child: const Center(
                                            child: CircularProgressIndicator(),
                                          ),
                                        ),
                                        errorWidget: (context, url, error) {
                                          debugPrint(
                                              'CachedNetworkImage error for URL: $url');
                                          debugPrint(
                                              'CachedNetworkImage headers used: $headers');
                                          debugPrint('Error: $error');
                                          return Container(
                                            height: 200,
                                            color: Colors.grey[200],
                                            child: Column(
                                              mainAxisAlignment:
                                                  MainAxisAlignment.center,
                                              children: [
                                                Icon(Icons.error_outline,
                                                    color: Colors.grey[400],
                                                    size: 48),
                                                const SizedBox(height: 8),
                                                Text(
                                                  'فشل تحميل الصورة',
                                                  style: TextStyle(
                                                      color: Colors.grey[600]),
                                                ),
                                                const SizedBox(height: 4),
                                                Text(
                                                  url,
                                                  style: TextStyle(
                                                      color: Colors.grey[500],
                                                      fontSize: 10),
                                                  maxLines: 2,
                                                  overflow:
                                                      TextOverflow.ellipsis,
                                                ),
                                              ],
                                            ),
                                          );
                                        },
                                      );
                                    },
                                  )
                                : Container(
                                    height: 200,
                                    color: Colors.grey[200],
                                    child: const Center(
                                      child: CircularProgressIndicator(),
                                    ),
                                  ),
                          ),
                        ),
                      ],
                    ),
                  ),
                const SizedBox(height: 16),
                // Notes
                Container(
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(
                        MobileUIUtils.getBorderRadius('md')),
                    border: Border.all(color: Colors.grey[200]!),
                  ),
                  padding: const EdgeInsets.all(16),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          color: Colors.grey[100],
                          borderRadius: BorderRadius.circular(
                              MobileUIUtils.getBorderRadius('md')),
                        ),
                        child:
                            Icon(Icons.note, color: Colors.grey[500], size: 20),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'ملاحظات',
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w600,
                                color: Colors.black87,
                              ),
                            ),
                            const SizedBox(height: 8),
                            Text(
                              bill.noteAr ?? bill.note ?? 'لا توجد ملاحظات',
                              style: TextStyle(
                                fontSize: 14,
                                color: bill.noteAr != null || bill.note != null
                                    ? Colors.black87
                                    : Colors.grey[400],
                                height: 1.5,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ).animate().fadeIn(duration: const Duration(milliseconds: 200)).slideY(
              begin: 0.1,
              end: 0,
              duration: const Duration(milliseconds: 300),
              curve: Curves.easeOut,
            );
  }
}
