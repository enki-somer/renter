import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../providers/owner_providers.dart';
import '../../domain/models/owner_unit.dart';
import '../../domain/models/owner_receipt.dart';
import 'receipt_view_screen.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';
import 'package:almalakya_mobile/features/tenant/presentation/screens/contract/contract_screen.dart';

class TenantPaymentDetailsScreen extends ConsumerStatefulWidget {
  final OwnerUnit unit;
  final String buildingId;
  final String buildingNameAr;

  const TenantPaymentDetailsScreen({
    super.key,
    required this.unit,
    required this.buildingId,
    required this.buildingNameAr,
  });

  @override
  ConsumerState<TenantPaymentDetailsScreen> createState() =>
      _TenantPaymentDetailsScreenState();
}

class _TenantPaymentDetailsScreenState
    extends ConsumerState<TenantPaymentDetailsScreen> {
  /// When non-null, filters payment list and summary to this calendar month (day ignored).
  DateTime? _selectedMonth;

  String _formatCurrency(double amount) {
    final formatter = NumberFormat.currency(
      symbol: 'د.ع',
      decimalDigits: 0,
      locale: 'ar_IQ',
    );
    return formatter.format(amount);
  }

  String _formatDate(String isoDate) {
    try {
      final d = DateTime.parse(isoDate);
      return DateFormat('d MMM yyyy', 'ar').format(d);
    } catch (_) {
      return isoDate;
    }
  }

  List<OwnerReceipt> _unitReceipts(List<OwnerReceipt> all) {
    final u = widget.unit;
    return all
        .where((r) =>
            r.unitNumber == u.unitNumber ||
            (u.unitDisplayName != null &&
                r.unitNumber == u.unitDisplayName))
        .toList()
      ..sort((a, b) {
        try {
          return DateTime.parse(b.issuedDate)
              .compareTo(DateTime.parse(a.issuedDate));
        } catch (_) {
          return 0;
        }
      });
  }

  List<OwnerReceipt> _applyMonthFilter(List<OwnerReceipt> sorted) {
    if (_selectedMonth == null) return sorted;
    final y = _selectedMonth!.year;
    final m = _selectedMonth!.month;
    return sorted.where((r) {
      try {
        final d = DateTime.parse(r.issuedDate);
        if (d.year == y && d.month == m) return true;
      } catch (_) {}
      final pm = r.receiptData?.periodMonth;
      final py = r.receiptData?.periodYear;
      if (pm != null && py != null) return py == y && pm == m;
      return false;
    }).toList();
  }

  void _openContract(BuildContext context, Lease lease) {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => ContractScreen(leaseId: lease.id),
      ),
    );
  }

  void _showMonthFilterSheet() {
    final screenHeight = MediaQuery.of(context).size.height;
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: OwnerColors.lightSurface,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(
          top: Radius.circular(OwnerRadii.lg),
        ),
      ),
      builder: (ctx) => Directionality(
        textDirection: ui.TextDirection.rtl,
        child: ConstrainedBox(
          constraints: BoxConstraints(
            maxHeight: screenHeight * 0.72,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  OwnerSpacing.lg,
                  OwnerSpacing.md,
                  OwnerSpacing.lg,
                  OwnerSpacing.sm,
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    IconButton(
                      icon: const Icon(Icons.close_rounded,
                          color: OwnerColors.lightSecondaryText),
                      onPressed: () => Navigator.pop(ctx),
                    ),
                    const Text(
                      'تصفية حسب الشهر',
                      style: TextStyle(
                        fontSize: 17,
                        fontWeight: FontWeight.w700,
                        color: OwnerColors.lightPrimaryText,
                      ),
                    ),
                    const SizedBox(width: 48),
                  ],
                ),
              ),
              ListTile(
                leading: const Icon(Icons.all_inclusive_rounded,
                    color: OwnerColors.lightPrimary),
                title: const Text('كل الأشهر'),
                trailing: _selectedMonth == null
                    ? const Icon(Icons.check_rounded,
                        color: OwnerColors.lightPrimary, size: 20)
                    : null,
                onTap: () {
                  setState(() => _selectedMonth = null);
                  Navigator.pop(ctx);
                },
              ),
              const Divider(height: 1),
              Flexible(
                child: ListView.builder(
                  itemCount: 36,
                  itemBuilder: (context, i) {
                    final now = DateTime.now();
                    final d = DateTime(now.year, now.month - i, 1);
                    final label = DateFormat('MMMM yyyy', 'ar').format(d);
                    final isSel = _selectedMonth != null &&
                        _selectedMonth!.year == d.year &&
                        _selectedMonth!.month == d.month;
                    return ListTile(
                      title: Text(label),
                      trailing: isSel
                          ? const Icon(Icons.check_rounded,
                              color: OwnerColors.lightPrimary, size: 20)
                          : null,
                      onTap: () {
                        setState(() => _selectedMonth = d);
                        Navigator.pop(ctx);
                      },
                    );
                  },
                ),
              ),
              SizedBox(height: MediaQuery.of(ctx).padding.bottom),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final receiptsAsync =
        ref.watch(ownerBuildingAllReceiptsProvider(widget.buildingId));

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: Scaffold(
        backgroundColor: OwnerColors.lightBackground,
        body: SafeArea(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              _buildHeader(context),
              Expanded(
                child: receiptsAsync.when(
                  data: (all) {
                    final baseReceipts = _unitReceipts(all);
                    final displayReceipts = _applyMonthFilter(baseReceipts);
                    return _buildBody(context, baseReceipts, displayReceipts);
                  },
                  loading: () =>
                      const Center(child: CircularProgressIndicator()),
                  error: (e, _) => Center(
                    child: Text(
                      'خطأ في تحميل البيانات: $e',
                      style: const TextStyle(
                        color: OwnerColors.lightError,
                        fontSize: 14,
                      ),
                      textAlign: TextAlign.center,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildHeader(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(
        OwnerSpacing.lg,
        OwnerSpacing.md,
        OwnerSpacing.lg,
        OwnerSpacing.md,
      ),
      decoration: BoxDecoration(
        color: OwnerColors.lightSurface,
        border: const Border(
          bottom: BorderSide(color: OwnerColors.lightDivider, width: 1),
        ),
        boxShadow: OwnerShadows.sm,
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          _IconBtn(
            icon: Icons.filter_list_outlined,
            active: _selectedMonth != null,
            onTap: _showMonthFilterSheet,
          ),
          // Center: title
          const Expanded(
            child: Text(
              'تفاصيل المستأجر',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.w700,
                color: OwnerColors.lightPrimaryText,
                height: 1.35,
              ),
            ),
          ),
          // Right: back
          _IconBtn(
            icon: Icons.arrow_forward_rounded,
            onTap: () => Navigator.of(context).pop(),
          ),
        ],
      ),
    );
  }

  Widget _buildBody(
    BuildContext context,
    List<OwnerReceipt> allUnitReceipts,
    List<OwnerReceipt> displayReceipts,
  ) {
    final lease = widget.unit.lease!;
    final renter = widget.unit.renter!;
    final monthlyDue = lease.rentAmount + (lease.servicesFee ?? 0);

    final double totalPaid;
    final double remaining;
    if (_selectedMonth == null) {
      totalPaid = allUnitReceipts.fold<double>(0, (s, r) => s + r.amount);
      final now = DateTime.now();
      final paidThisMonth = allUnitReceipts
          .where((r) {
            try {
              final d = DateTime.parse(r.issuedDate);
              return d.month == now.month && d.year == now.year;
            } catch (_) {
              return false;
            }
          })
          .fold<double>(0, (s, r) => s + r.amount);
      remaining = (monthlyDue - paidThisMonth).clamp(0.0, double.infinity);
    } else {
      totalPaid =
          displayReceipts.fold<double>(0, (s, r) => s + r.amount);
      remaining = (monthlyDue - totalPaid).clamp(0.0, double.infinity);
    }

    return RefreshIndicator(
      onRefresh: () async {
        ref.invalidate(ownerBuildingAllReceiptsProvider(widget.buildingId));
        await ref.read(
          ownerBuildingAllReceiptsProvider(widget.buildingId).future,
        );
      },
      child: CustomScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        slivers: [
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(OwnerSpacing.lg),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  _buildLeaseCard(context, lease, renter),
                  const SizedBox(height: OwnerSpacing.lg),
                  _buildSummaryRow(totalPaid, remaining),
                  const SizedBox(height: OwnerSpacing.lg),
                  _buildHistorySection(context, displayReceipts),
                  const SizedBox(height: OwnerSpacing.xl),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLeaseCard(
      BuildContext context, Lease lease, Renter renter) {
    return Container(
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topRight,
          end: Alignment.bottomLeft,
          colors: [OwnerColors.lightSurface, OwnerColors.lightBackground],
        ),
        borderRadius: OwnerRadii.lgRadius,
        boxShadow: OwnerShadows.md,
        border: Border.all(color: OwnerColors.lightDivider, width: 1),
      ),
      padding: const EdgeInsets.all(OwnerSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Icon + lease type + contract number
          Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Container(
                width: 56,
                height: 56,
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: [
                      OwnerColors.lightPrimary,
                      OwnerColors.lightSecondary,
                    ],
                  ),
                  borderRadius: OwnerRadii.mdRadius,
                ),
                child: const Icon(
                  Icons.description_rounded,
                  color: Colors.white,
                  size: 28,
                ),
              ),
              const SizedBox(width: OwnerSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'عقد الإيجار السكني',
                      style: TextStyle(
                        fontSize: 17,
                        fontWeight: FontWeight.w700,
                        color: OwnerColors.lightPrimaryText,
                        height: 1.35,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'رقم العقد: #${lease.id}',
                      style: const TextStyle(
                        fontSize: 10,
                        color: OwnerColors.lightSecondaryText,
                        height: 1.3,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: OwnerSpacing.lg),
          // Tenant info box
          Container(
            padding: const EdgeInsets.all(OwnerSpacing.md),
            decoration: BoxDecoration(
              color: OwnerColors.lightBackground,
              borderRadius: OwnerRadii.mdRadius,
              border: Border.all(color: OwnerColors.lightDivider, width: 1),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  renter.name,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                    color: OwnerColors.lightPrimaryText,
                    height: 1.5,
                  ),
                ),
                const SizedBox(height: OwnerSpacing.xs),
                Row(
                  mainAxisAlignment: MainAxisAlignment.start,
                  children: [
                    Text(
                      '${widget.buildingNameAr} - وحدة ${widget.unit.unitDisplayName ?? widget.unit.unitNumber}',
                      style: const TextStyle(
                        fontSize: 14,
                        color: OwnerColors.lightSecondaryText,
                        height: 1.45,
                      ),
                    ),
                    const SizedBox(width: OwnerSpacing.xs),
                    const Icon(
                      Icons.location_on_rounded,
                      size: 14,
                      color: OwnerColors.lightSecondaryText,
                    ),
                  ],
                ),
                const SizedBox(height: OwnerSpacing.xs),
                Row(
                  mainAxisAlignment: MainAxisAlignment.start,
                  children: [
                    Text(
                      _buildLeaseDateRange(widget.unit.lease!),
                      style: const TextStyle(
                        fontSize: 12,
                        color: OwnerColors.lightHint,
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(width: OwnerSpacing.xs),
                    const Icon(
                      Icons.calendar_today_rounded,
                      size: 12,
                      color: OwnerColors.lightHint,
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: OwnerSpacing.lg),
          if (lease.contractFile != null &&
              lease.contractFile!.trim().isNotEmpty) ...[
            OutlinedButton.icon(
              onPressed: () => _openContract(context, lease),
              icon: const Icon(Icons.insert_drive_file_outlined, size: 18),
              label: const Text('عرض نسخة العقد'),
              style: OutlinedButton.styleFrom(
                foregroundColor: OwnerColors.lightPrimary,
                side: const BorderSide(
                  color: OwnerColors.lightPrimary,
                  width: 1.5,
                ),
                padding: const EdgeInsets.symmetric(
                  vertical: OwnerSpacing.sm + 4,
                ),
                shape: RoundedRectangleBorder(
                  borderRadius: OwnerRadii.mdRadius,
                ),
                textStyle: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  String _buildLeaseDateRange(Lease lease) {
    final start = _formatDate(lease.leaseStartDate);
    if (lease.leaseEndDate != null && lease.leaseEndDate!.isNotEmpty) {
      final end = _formatDate(lease.leaseEndDate!);
      return '$start — $end';
    }
    return 'من $start';
  }

  Widget _buildSummaryRow(double totalPaid, double remaining) {
    return Row(
      children: [
        Expanded(
          child: _SummaryTile(
            label: 'إجمالي المدفوع',
            value: _formatCurrency(totalPaid),
            color: OwnerColors.lightSuccess,
          ),
        ),
        const SizedBox(width: OwnerSpacing.md),
        Expanded(
          child: _SummaryTile(
            label: 'المتبقي',
            value: _formatCurrency(remaining),
            color: OwnerColors.lightError,
          ),
        ),
      ],
    );
  }

  Widget _buildHistorySection(
      BuildContext context, List<OwnerReceipt> receipts) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // Header row
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 4),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Row(
                children: [
                  const Icon(
                    Icons.history_rounded,
                    size: 18,
                    color: OwnerColors.lightPrimaryText,
                  ),
                  const SizedBox(width: OwnerSpacing.xs),
                  const Text(
                    'سجل المدفوعات',
                    style: TextStyle(
                      fontSize: 17,
                      fontWeight: FontWeight.w700,
                      color: OwnerColors.lightPrimaryText,
                      height: 1.35,
                    ),
                  ),
                ],
              ),
              Text(
                _selectedMonth == null
                    ? 'الأحدث أولاً'
                    : DateFormat('MMMM yyyy', 'ar').format(_selectedMonth!),
                style: const TextStyle(
                  fontSize: 10,
                  fontWeight: FontWeight.w600,
                  color: OwnerColors.lightSecondaryText,
                  height: 1.3,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: OwnerSpacing.md),
        if (receipts.isEmpty)
          Container(
            padding: const EdgeInsets.symmetric(vertical: OwnerSpacing.xl),
            child: const Center(
              child: Text(
                'لا توجد مدفوعات مسجلة',
                style: TextStyle(
                  color: OwnerColors.lightSecondaryText,
                  fontSize: 14,
                ),
              ),
            ),
          )
        else
          Column(
            children: [
              for (final receipt in receipts)
                _HistoryItem(
                  receipt: receipt,
                  formatDate: _formatDate,
                  formatCurrency: _formatCurrency,
                  onViewReceipt: () => Navigator.of(context).push(
                    MaterialPageRoute(
                      builder: (_) => ReceiptViewScreen(
                        receiptType: 'collection',
                        receipt: receipt,
                      ),
                    ),
                  ),
                ),
            ],
          ),
      ],
    );
  }
}

// ─── History Item ─────────────────────────────────────────────────────────────

class _HistoryItem extends StatelessWidget {
  final OwnerReceipt receipt;
  final String Function(String) formatDate;
  final String Function(double) formatCurrency;
  final VoidCallback onViewReceipt;

  const _HistoryItem({
    required this.receipt,
    required this.formatDate,
    required this.formatCurrency,
    required this.onViewReceipt,
  });

  bool get _isCompleted {
    final type = receipt.paymentType ??
        receipt.receiptData?.paymentType ??
        '';
    return type != 'partial' && type != 'partial_overdue';
  }

  @override
  Widget build(BuildContext context) {
    final statusLabel = _isCompleted ? 'مكتمل' : 'قيد المعالجة';
    final statusColor =
        _isCompleted ? OwnerColors.lightSuccess : OwnerColors.lightAccent;

    return Container(
      margin: const EdgeInsets.only(bottom: OwnerSpacing.sm),
      padding: const EdgeInsets.symmetric(
        horizontal: OwnerSpacing.md,
        vertical: OwnerSpacing.sm + 2,
      ),
      decoration: BoxDecoration(
        color: OwnerColors.lightSurface,
        borderRadius: OwnerRadii.mdRadius,
        boxShadow: OwnerShadows.sm,
        border: Border.all(color: OwnerColors.lightDivider, width: 1),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          // Right: date + status (RTL start = visual right)
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  formatDate(receipt.issuedDate),
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: OwnerColors.lightPrimaryText,
                    height: 1.3,
                  ),
                ),
                const SizedBox(height: 4),
                _StatusBadge(label: statusLabel, color: statusColor),
              ],
            ),
          ),
          // Center: amount
          Text(
            formatCurrency(receipt.amount),
            style: const TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w800,
              color: OwnerColors.lightPrimaryText,
              height: 1.1,
              letterSpacing: -0.3,
            ),
          ),
          const SizedBox(width: OwnerSpacing.sm),
          // Left: receipt button (RTL end = visual left)
          OutlinedButton.icon(
            onPressed: onViewReceipt,
            icon: const Icon(Icons.receipt_long_rounded, size: 14),
            label: const Text('إيصال'),
            style: OutlinedButton.styleFrom(
              foregroundColor: OwnerColors.lightPrimary,
              side: const BorderSide(
                color: OwnerColors.lightPrimary,
                width: 1,
              ),
              padding: const EdgeInsets.symmetric(
                horizontal: OwnerSpacing.sm,
                vertical: 4,
              ),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(OwnerRadii.sm),
              ),
              minimumSize: Size.zero,
              tapTargetSize: MaterialTapTargetSize.shrinkWrap,
              textStyle: const TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

class _StatusBadge extends StatelessWidget {
  final String label;
  final Color color;

  const _StatusBadge({required this.label, required this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(OwnerRadii.full),
        border: Border.all(color: color.withOpacity(0.3), width: 1),
      ),
      child: Text(
        label,
        style: TextStyle(
          fontSize: 10,
          fontWeight: FontWeight.w600,
          color: color,
          height: 1.2,
        ),
      ),
    );
  }
}

// ─── Summary Tile ─────────────────────────────────────────────────────────────

class _SummaryTile extends StatelessWidget {
  final String label;
  final String value;
  final Color color;

  const _SummaryTile({
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(OwnerSpacing.md),
      decoration: BoxDecoration(
        color: color.withOpacity(0.06),
        borderRadius: OwnerRadii.mdRadius,
        border: Border.all(color: color.withOpacity(0.25), width: 1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w600,
              color: color.withOpacity(0.85),
              height: 1.3,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            value,
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w800,
              color: color,
              height: 1.1,
              letterSpacing: -0.3,
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }
}

// ─── Icon Button ──────────────────────────────────────────────────────────────

class _IconBtn extends StatelessWidget {
  final IconData icon;
  final VoidCallback onTap;
  final bool active;

  const _IconBtn({
    required this.icon,
    required this.onTap,
    this.active = false,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 36,
        height: 36,
        decoration: BoxDecoration(
          color: active
              ? OwnerColors.lightPrimary.withOpacity(0.1)
              : Colors.transparent,
          borderRadius: BorderRadius.circular(OwnerRadii.sm),
        ),
        child: Icon(
          icon,
          size: 22,
          color: active
              ? OwnerColors.lightPrimary
              : OwnerColors.lightPrimaryText,
        ),
      ),
    );
  }
}
