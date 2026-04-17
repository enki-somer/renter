import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:ui' as ui show TextDirection;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/payment_filter_tabs.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/payment_card.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/payment_detail_modal.dart';
import 'package:almalakya_mobile/features/tenant/data/models/tenant_payment_history.dart';
import 'package:almalakya_mobile/shared/widgets/empty_state_widget.dart';

// Filter state provider
final paymentFilterProvider = StateProvider<PaymentFilterType>((ref) => 'all');

class PaymentsScreen extends ConsumerStatefulWidget {
  const PaymentsScreen({super.key});

  @override
  ConsumerState<PaymentsScreen> createState() => _PaymentsScreenState();
}

class _PaymentsScreenState extends ConsumerState<PaymentsScreen> {
  final ScrollController _scrollController = ScrollController();

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  Map<PaymentFilterType, int> _calculateCounts(
      List<TenantPaymentHistory> payments) {
    int allCount = 0;
    int completedCount = 0;
    int pendingCount = 0;

    for (final monthData in payments) {
      final rentInsurancePayments = monthData.payments.where((payment) {
        final paymentType = payment.receiptData?['payment_type'];
        return paymentType == null ||
            paymentType == 'rent' ||
            paymentType == 'insurance';
      }).toList();

      allCount += rentInsurancePayments.length;
      completedCount += rentInsurancePayments
          .where((p) => p.status == 'paid' || p.status == 'partial')
          .length;
      pendingCount += rentInsurancePayments
          .where((p) =>
              p.status == 'pending' ||
              p.status == 'overdue' ||
              p.status == 'partial_overdue')
          .length;
    }

    return {
      'all': allCount,
      'completed': completedCount,
      'pending': pendingCount,
    };
  }

  List<TenantPaymentHistory> _filterPayments(
      List<TenantPaymentHistory> payments) {
    final filter = ref.watch(paymentFilterProvider);

    return payments
        .map((monthData) {
          // Filter to only rent and insurance payments
          var filteredPayments = monthData.payments.where((payment) {
            final paymentType = payment.receiptData?['payment_type'];
            return paymentType == null ||
                paymentType == 'rent' ||
                paymentType == 'insurance';
          }).toList();

          // Filter by status
          if (filter == 'completed') {
            filteredPayments = filteredPayments
                .where((p) => p.status == 'paid' || p.status == 'partial')
                .toList();
          } else if (filter == 'pending') {
            filteredPayments = filteredPayments
                .where((p) =>
                    p.status == 'pending' ||
                    p.status == 'overdue' ||
                    p.status == 'partial_overdue')
                .toList();
          }

          // Recalculate totals
          final totalAmount = filteredPayments.fold<double>(
            0.0,
            (sum, p) => sum + p.amount,
          );
          final totalPaid = filteredPayments.fold<double>(
            0.0,
            (sum, p) => sum + p.paidAmount,
          );

          return TenantPaymentHistory(
            month: monthData.month,
            year: monthData.year,
            monthName: monthData.monthName,
            monthNameAr: monthData.monthNameAr,
            payments: filteredPayments,
            totalAmount: totalAmount,
            totalPaid: totalPaid,
          );
        })
        .where((monthData) => monthData.payments.isNotEmpty)
        .toList();
  }

  String _formatPromotionalTitle(TenantPaymentHistory monthData) {
    final promotionalPayment = monthData.payments.firstWhere(
      (p) =>
          p.paymentMethod == 'promotional' ||
          p.receiptData?['is_promotional'] == true,
      orElse: () => monthData.payments.first,
    );

    if (promotionalPayment.receiptData?['payment_details'] == null) {
      return '${monthData.monthNameAr} ${monthData.year}';
    }

    final details = promotionalPayment.receiptData!['payment_details'] as List?;
    if (details == null || details.isEmpty) {
      return '${monthData.monthNameAr} ${monthData.year}';
    }

    final firstMonth = details[0] as Map<String, dynamic>;
    final lastMonth = details[details.length - 1] as Map<String, dynamic>;
    final firstMonthName = DateFormatter.arabicMonths[firstMonth['month'] - 1];
    final lastMonthName = DateFormatter.arabicMonths[lastMonth['month'] - 1];

    if (details.length == 1) {
      return '$firstMonthName ${firstMonth['year']}';
    } else if (firstMonth['year'] == lastMonth['year']) {
      return '$firstMonthName - $lastMonthName ${firstMonth['year']}';
    } else {
      return '$firstMonthName ${firstMonth['year']} - $lastMonthName ${lastMonth['year']}';
    }
  }

  void _showPaymentDetail(
    String paymentId,
    String? receiptId,
    String? status,
    double? amount,
    String? dueDate,
    Map<String, dynamic>? receiptData,
  ) {
    HapticFeedback.mediumImpact();
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => PaymentDetailModal(
        paymentId: paymentId,
        receiptId: receiptId,
        paymentStatus: status,
        amount: amount,
        dueDate: dueDate,
        receiptData: receiptData,
        onClose: () => Navigator.of(context).pop(),
      ),
    );
  }

  Widget _buildEmptyState() {
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );
    final filter = ref.watch(paymentFilterProvider);
    final subtitle = filter == 'completed'
        ? 'لا توجد مدفوعات مكتملة'
        : filter == 'pending'
            ? 'لا توجد مدفوعات معلقة'
            : 'لا توجد مدفوعات إيجار أو تأمين';
    return EmptyStateWidget(
      icon: Icons.receipt_outlined,
      title: 'لا توجد مدفوعات',
      subtitle: subtitle,
      useSliver: true,
      sliverBottomPadding: safeArea.bottom + 100,
      iconColor: const Color(0xFF6366F1),
    );
  }

  @override
  Widget build(BuildContext context) {
    final paymentsAsync = ref.watch(paymentHistoryProvider);
    final filter = ref.watch(paymentFilterProvider);
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      top: true,
      bottom: true,
    );

    return Scaffold(
      backgroundColor: const Color(0xFFF5F5F5),
      body: Directionality(
        textDirection: ui.TextDirection.rtl,
        child: paymentsAsync.when(
          data: (payments) {
            final counts = _calculateCounts(payments);
            final filteredPayments = _filterPayments(payments);

            return RefreshIndicator(
              onRefresh: () async {
                ref.invalidate(paymentHistoryProvider);
                await ref.read(paymentHistoryProvider.future);
              },
              child: CustomScrollView(
                controller: _scrollController,
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: [
                  // Header
                  SliverAppBar(
                    expandedHeight: 120,
                    floating: false,
                    pinned: true,
                    backgroundColor: Colors.white,
                    elevation: 0,
                    flexibleSpace: FlexibleSpaceBar(
                      background: Container(
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                            colors: [
                              const Color(0xFF6366F1).withOpacity(0.2),
                              const Color(0xFF6366F1).withOpacity(0.1),
                              Colors.transparent,
                            ],
                          ),
                        ),
                        padding: EdgeInsets.only(
                          top: safeArea.top + 16,
                          left: 16,
                          right: 16,
                          bottom: 16,
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  const Text(
                                    'سجل المدفوعات',
                                    style: TextStyle(
                                      fontSize: 28,
                                      fontWeight: FontWeight.bold,
                                      color: Colors.black87,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Row(
                                    children: [
                                      Icon(
                                        Icons.payment,
                                        size: 14,
                                        color: Colors.grey[600],
                                      ),
                                      const SizedBox(width: 4),
                                      Text(
                                        '${payments.length} شهر متاح',
                                        style: TextStyle(
                                          fontSize: 14,
                                          color: Colors.grey[600],
                                        ),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            Container(
                              width: 56,
                              height: 56,
                              decoration: BoxDecoration(
                                gradient: const LinearGradient(
                                  begin: Alignment.topLeft,
                                  end: Alignment.bottomRight,
                                  colors: [
                                    Color(0xFF6366F1),
                                    Color(0xFF4F46E5),
                                  ],
                                ),
                                borderRadius: BorderRadius.circular(
                                  MobileUIUtils.getBorderRadius('md'),
                                ),
                                boxShadow: MobileUIUtils.getElevation(2),
                              ),
                              child: const Icon(
                                Icons.payment,
                                color: Colors.white,
                                size: 28,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  // Filter Tabs
                  if (payments.isNotEmpty)
                    SliverToBoxAdapter(
                      child: PaymentFilterTabs(
                        activeFilter: filter,
                        onFilterChange: (newFilter) {
                          ref.read(paymentFilterProvider.notifier).state =
                              newFilter;
                        },
                        counts: counts,
                      ),
                    ),
                  // Empty state
                  if (filteredPayments.isEmpty) _buildEmptyState(),
                  // Payment groups by month
                  if (filteredPayments.isNotEmpty)
                    SliverPadding(
                      padding: EdgeInsets.only(
                        top: 8,
                        bottom: safeArea.bottom + 100,
                      ),
                      sliver: SliverList(
                        delegate: SliverChildBuilderDelegate(
                          (context, index) {
                            final monthData = filteredPayments[index];
                            final monthTitle =
                                _formatPromotionalTitle(monthData);

                            return Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 16,
                                vertical: 8,
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  // Month header
                                  Padding(
                                    padding: const EdgeInsets.only(bottom: 12),
                                    child: Row(
                                      mainAxisAlignment:
                                          MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text(
                                          monthTitle,
                                          style: const TextStyle(
                                            fontSize: 18,
                                            fontWeight: FontWeight.bold,
                                            color: Colors.black87,
                                          ),
                                        ),
                                        Container(
                                          padding: const EdgeInsets.symmetric(
                                            horizontal: 10,
                                            vertical: 4,
                                          ),
                                          decoration: BoxDecoration(
                                            color: Colors.grey[200],
                                            borderRadius: BorderRadius.circular(
                                              MobileUIUtils.getBorderRadius(
                                                  'full'),
                                            ),
                                          ),
                                          child: Text(
                                            '${monthData.payments.length} مدفوعات',
                                            style: TextStyle(
                                              fontSize: 12,
                                              fontWeight: FontWeight.w600,
                                              color: Colors.grey[700],
                                            ),
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                  // Payment cards
                                  ...monthData.payments
                                      .asMap()
                                      .entries
                                      .map((entry) {
                                    final paymentIndex = entry.key;
                                    final payment = entry.value;
                                    return Padding(
                                      padding: EdgeInsets.only(
                                        bottom: paymentIndex <
                                                monthData.payments.length - 1
                                            ? 12
                                            : 0,
                                      ),
                                      child: PaymentCard(
                                        payment: payment,
                                        onTap: () => _showPaymentDetail(
                                          payment.id,
                                          payment.receiptId,
                                          payment.status,
                                          payment.amount,
                                          payment.dueDate,
                                          payment.receiptData,
                                        ),
                                      )
                                          .animate()
                                          .fadeIn(
                                            delay: Duration(
                                                milliseconds:
                                                    paymentIndex * 50),
                                            duration: 300.ms,
                                          )
                                          .slideY(
                                            begin: 0.1,
                                            end: 0,
                                            delay: Duration(
                                                milliseconds:
                                                    paymentIndex * 50),
                                            duration: 300.ms,
                                          ),
                                    );
                                  }),
                                ],
                              ),
                            );
                          },
                          childCount: filteredPayments.length,
                        ),
                      ),
                    ),
                ],
              ),
            );
          },
          loading: () {
            final safeArea = MobileUIUtils.getSafeAreaPadding(
              context,
              bottom: true,
            );
            return Scaffold(
              backgroundColor: const Color(0xFFF5F5F5),
              body: Padding(
                padding: EdgeInsets.only(bottom: safeArea.bottom + 100),
                child: Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const CircularProgressIndicator(),
                      const SizedBox(height: 16),
                      Text(
                        'جاري تحميل المدفوعات...',
                        style: TextStyle(color: Colors.grey[600]),
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
          error: (error, stack) {
            final safeArea = MobileUIUtils.getSafeAreaPadding(
              context,
              bottom: true,
            );
            return Scaffold(
              backgroundColor: const Color(0xFFF5F5F5),
              body: Padding(
                padding: EdgeInsets.only(bottom: safeArea.bottom + 100),
                child: Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(
                        Icons.error_outline,
                        size: 64,
                        color: Colors.grey[400],
                      ),
                      const SizedBox(height: 16),
                      Text(
                        'فشل في تحميل سجل المدفوعات',
                        style: TextStyle(
                          fontSize: 18,
                          color: Colors.grey[600],
                        ),
                      ),
                      const SizedBox(height: 8),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 32),
                        child: Text(
                          error.toString(),
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.grey[500],
                          ),
                          textAlign: TextAlign.center,
                          maxLines: 3,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(height: 24),
                      ElevatedButton(
                        onPressed: () => ref.refresh(paymentHistoryProvider),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF6366F1),
                          padding: const EdgeInsets.symmetric(
                            horizontal: 24,
                            vertical: 12,
                          ),
                        ),
                        child: const Text(
                          'إعادة المحاولة',
                          style: TextStyle(color: Colors.white),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}
