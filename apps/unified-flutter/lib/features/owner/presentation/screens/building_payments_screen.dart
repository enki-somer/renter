import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../providers/owner_providers.dart';
import '../../domain/models/owner_unit.dart';
import '../../domain/models/owner_receipt.dart';
import '../widgets/payments/tenant_payment_card.dart';
import 'tenant_payment_details_screen.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';

class BuildingPaymentsScreen extends ConsumerStatefulWidget {
  final String buildingId;
  final String buildingName;

  const BuildingPaymentsScreen({
    super.key,
    required this.buildingId,
    required this.buildingName,
  });

  @override
  ConsumerState<BuildingPaymentsScreen> createState() =>
      _BuildingPaymentsScreenState();
}

class _BuildingPaymentsScreenState
    extends ConsumerState<BuildingPaymentsScreen> {
  TenantPaymentStatus? _activeFilter;
  bool _showSearch = false;
  String _searchQuery = '';
  final TextEditingController _searchCtrl = TextEditingController();

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  String _formatCurrency(double amount) {
    final formatter = NumberFormat.currency(
      symbol: 'د.ع',
      decimalDigits: 0,
      locale: 'ar_IQ',
    );
    return formatter.format(amount);
  }

  TenantPaymentStatus _deriveStatus(OwnerUnit unit, List<OwnerReceipt> receipts) {
    final lease = unit.lease!;
    final now = DateTime.now();

    final unitReceipts = receipts.where((r) {
      final sameUnit = r.unitNumber == unit.unitNumber ||
          r.unitNumber == unit.unitDisplayName;
      final sameMonth = () {
        try {
          final d = DateTime.parse(r.issuedDate);
          return d.month == now.month && d.year == now.year;
        } catch (_) {
          return false;
        }
      }();
      return sameUnit && sameMonth;
    }).toList();

    if (unitReceipts.isEmpty) {
      final paymentDay = lease.paymentDay;
      if (now.day > paymentDay) {
        return TenantPaymentStatus.late;
      }
      return TenantPaymentStatus.pending;
    }

    final totalPaid = unitReceipts.fold<double>(0, (sum, r) => sum + r.amount);
    final totalDue = lease.rentAmount + (lease.servicesFee ?? 0);

    final hasPartialType = unitReceipts.any(
      (r) =>
          r.paymentType == 'partial' ||
          r.paymentType == 'partial_overdue' ||
          r.receiptData?.paymentType == 'partial',
    );

    if (hasPartialType || totalPaid < totalDue * 0.99) {
      return TenantPaymentStatus.partial;
    }
    return TenantPaymentStatus.paid;
  }

  double? _derivePaidAmount(OwnerUnit unit, List<OwnerReceipt> receipts) {
    final now = DateTime.now();
    final unitReceipts = receipts.where((r) {
      final sameUnit = r.unitNumber == unit.unitNumber ||
          r.unitNumber == unit.unitDisplayName;
      final sameMonth = () {
        try {
          final d = DateTime.parse(r.issuedDate);
          return d.month == now.month && d.year == now.year;
        } catch (_) {
          return false;
        }
      }();
      return sameUnit && sameMonth;
    }).toList();
    if (unitReceipts.isEmpty) return null;
    return unitReceipts.fold<double>(0, (sum, r) => sum + r.amount);
  }

  List<TenantPaymentInfo> _buildPaymentInfoList(
    List<OwnerUnit> units,
    List<OwnerReceipt> receipts,
  ) {
    return units
        .where((u) => u.renter != null && u.lease != null)
        .map((u) {
          final status = _deriveStatus(u, receipts);
          final paid = _derivePaidAmount(u, receipts);
          final total = u.lease!.rentAmount + (u.lease!.servicesFee ?? 0);
          return TenantPaymentInfo(
            unit: u,
            paymentStatus: status,
            totalRentAmount: total,
            paidAmount: paid,
          );
        })
        .toList();
  }

  List<TenantPaymentInfo> _applyFilters(List<TenantPaymentInfo> list) {
    var filtered = list;

    if (_activeFilter != null) {
      filtered = filtered.where((i) => i.paymentStatus == _activeFilter).toList();
    }

    if (_searchQuery.isNotEmpty) {
      final q = _searchQuery.toLowerCase();
      filtered = filtered.where((i) {
        final name = i.unit.renter!.name.toLowerCase();
        final unit = (i.unit.unitDisplayName ?? i.unit.unitNumber).toLowerCase();
        return name.contains(q) || unit.contains(q);
      }).toList();
    }

    return filtered;
  }

  @override
  Widget build(BuildContext context) {
    final now = DateTime.now();
    final sharePct = ref
        .watch(
          ownerDashboardProvider(
            DashboardParams(month: now.month, year: now.year),
          ),
        )
        .maybeWhen(
          data: (d) {
            for (final ob in d.buildings) {
              if (ob.building.id == widget.buildingId) {
                return ob.sharePercentage;
              }
            }
            return 0.0;
          },
          orElse: () => 0.0,
        );
    final detailsAsync =
        ref.watch(ownerBuildingDetailsProvider(widget.buildingId));
    final receiptsAsync = ref.watch(
      ownerReceiptsProvider(
        ReceiptsParams(
          month: now.month,
          year: now.year,
          buildingId: widget.buildingId,
        ),
      ),
    );

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: Scaffold(
        backgroundColor: OwnerColors.lightBackground,
        body: SafeArea(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              _buildHeader(context),
              if (_showSearch) _buildSearchBar(),
              Expanded(
                child: detailsAsync.when(
                  data: (details) => receiptsAsync.when(
                    data: (receipts) {
                      final allInfo =
                          _buildPaymentInfoList(details.units, receipts);
                      final filtered = _applyFilters(allInfo);
                      return _buildContent(allInfo, filtered, sharePct);
                    },
                    loading: () => const Center(
                      child: CircularProgressIndicator(),
                    ),
                    error: (e, _) => _buildError(e.toString()),
                  ),
                  loading: () => const Center(
                    child: CircularProgressIndicator(),
                  ),
                  error: (e, _) => _buildError(e.toString()),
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
      decoration: const BoxDecoration(
        color: OwnerColors.lightSurface,
        border: Border(
          bottom: BorderSide(color: OwnerColors.lightDivider, width: 1),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              // Left: search + filter
              Row(
                children: [
                  _IconBtn(
                    icon: Icons.search_rounded,
                    onTap: () => setState(() {
                      _showSearch = !_showSearch;
                      if (!_showSearch) {
                        _searchQuery = '';
                        _searchCtrl.clear();
                      }
                    }),
                    active: _showSearch,
                  ),
                  const SizedBox(width: OwnerSpacing.xs),
                  _IconBtn(
                    icon: Icons.filter_list_rounded,
                    onTap: _showFilterSheet,
                  ),
                ],
              ),
              // Center: title
              Expanded(
                child: Text(
                  'مدفوعات ${widget.buildingName}',
                  textAlign: TextAlign.center,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    color: OwnerColors.lightPrimaryText,
                    height: 1.25,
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
        ],
      ),
    );
  }

  Widget _buildSearchBar() {
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: OwnerSpacing.md,
        vertical: OwnerSpacing.sm,
      ),
      color: OwnerColors.lightSurface,
      child: TextField(
        controller: _searchCtrl,
        autofocus: true,
        onChanged: (v) => setState(() => _searchQuery = v),
        decoration: InputDecoration(
          hintText: 'بحث باسم المستأجر أو رقم الوحدة...',
          hintStyle: const TextStyle(
            color: OwnerColors.lightHint,
            fontSize: 13,
          ),
          prefixIcon: const Icon(
            Icons.search_rounded,
            color: OwnerColors.lightHint,
            size: 20,
          ),
          suffixIcon: _searchQuery.isNotEmpty
              ? IconButton(
                  icon: const Icon(Icons.clear_rounded,
                      size: 18, color: OwnerColors.lightHint),
                  onPressed: () => setState(() {
                    _searchQuery = '';
                    _searchCtrl.clear();
                  }),
                )
              : null,
          filled: true,
          fillColor: OwnerColors.lightBackground,
          contentPadding: const EdgeInsets.symmetric(
            horizontal: OwnerSpacing.md,
            vertical: OwnerSpacing.sm,
          ),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(OwnerRadii.sm),
            borderSide: const BorderSide(color: OwnerColors.lightDivider),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(OwnerRadii.sm),
            borderSide: const BorderSide(color: OwnerColors.lightDivider),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(OwnerRadii.sm),
            borderSide:
                const BorderSide(color: OwnerColors.lightPrimary, width: 1.5),
          ),
        ),
      ),
    );
  }

  Widget _buildContent(
    List<TenantPaymentInfo> allInfo,
    List<TenantPaymentInfo> filtered,
    double sharePct,
  ) {
    final totalDue = allInfo.fold<double>(0, (s, i) => s + i.totalRentAmount);
    final totalPaid = allInfo
        .where((i) =>
            i.paymentStatus == TenantPaymentStatus.paid ||
            i.paymentStatus == TenantPaymentStatus.partial)
        .fold<double>(0, (s, i) => s + (i.paidAmount ?? i.totalRentAmount));
    final totalPending = totalDue - totalPaid;
    final shareFactor = sharePct / 100.0;
    final shareFromCollected = totalPaid * shareFactor;
    final shareFromExpected = totalDue * shareFactor;

    return RefreshIndicator(
      onRefresh: () async {
        final n = DateTime.now();
        ref.invalidate(ownerBuildingDetailsProvider(widget.buildingId));
        ref.invalidate(
          ownerDashboardProvider(
            DashboardParams(month: n.month, year: n.year),
          ),
        );
        ref.invalidate(ownerReceiptsProvider);
      },
      child: CustomScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        slivers: [
          // Stats row
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(
                OwnerSpacing.md,
                OwnerSpacing.md,
                OwnerSpacing.md,
                0,
              ),
              child: _buildStatsRow(
                totalPaid,
                totalPending,
                shareFromCollected,
                shareFromExpected,
                sharePct,
              ),
            ),
          ),

          // Filter chips
          SliverToBoxAdapter(
            child: _buildFilterChips(),
          ),

          // Count label
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(
                OwnerSpacing.lg,
                OwnerSpacing.md,
                OwnerSpacing.lg,
                OwnerSpacing.sm,
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    '${filtered.length} مستأجر',
                    style: const TextStyle(
                      fontSize: 12,
                      color: OwnerColors.lightSecondaryText,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  if (_activeFilter != null)
                    GestureDetector(
                      onTap: () => setState(() => _activeFilter = null),
                      child: const Text(
                        'مسح الفلتر',
                        style: TextStyle(
                          fontSize: 12,
                          color: OwnerColors.lightPrimary,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),

          // Tenant cards or empty
          if (filtered.isEmpty)
            const SliverFillRemaining(
              child: Center(
                child: Text(
                  'لا توجد نتائج',
                  style: TextStyle(
                    color: OwnerColors.lightSecondaryText,
                    fontSize: 15,
                  ),
                ),
              ),
            )
          else
            SliverPadding(
              padding: const EdgeInsets.fromLTRB(
                OwnerSpacing.md,
                0,
                OwnerSpacing.md,
                OwnerSpacing.xl,
              ),
              sliver: SliverList(
                delegate: SliverChildBuilderDelegate(
                  (context, index) {
                    final info = filtered[index];
                    return TenantPaymentCard(
                      info: info,
                      onDetailsPressed: () {
                        Navigator.of(context).push(
                          MaterialPageRoute(
                            builder: (_) => TenantPaymentDetailsScreen(
                              unit: info.unit,
                              buildingId: widget.buildingId,
                              buildingNameAr: widget.buildingName,
                            ),
                          ),
                        );
                      },
                    );
                  },
                  childCount: filtered.length,
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildStatsRow(
    double totalPaid,
    double totalPending,
    double shareFromCollected,
    double shareFromExpected,
    double sharePct,
  ) {
    final pending = totalPending < 0 ? 0.0 : totalPending;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // Row 1: two equal cards
        Row(
          textDirection: ui.TextDirection.rtl,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: _StatCard(
                label: 'تم تحصيله',
                amount: _formatCurrency(totalPaid),
                color: OwnerColors.lightSuccess,
              ),
            ),
            const SizedBox(width: OwnerSpacing.sm),
            Expanded(
              child: _StatCard(
                label: 'قيد الانتظار',
                amount: _formatCurrency(pending),
                color: OwnerColors.lightAccent,
              ),
            ),
          ],
        ),
        const SizedBox(height: OwnerSpacing.sm),
        // Row 2: owner share – full width
        _StatCard(
          label: 'حصتي',
          amount: _formatCurrency(shareFromCollected),
          color: OwnerColors.lightPrimary,
          subtitleLine1: '${sharePct.toStringAsFixed(1)}٪ من المحصّل',
          subtitleLine2: 'متوقع: ${_formatCurrency(shareFromExpected)}',
          fullWidth: true,
        ),
      ],
    );
  }

  Widget _buildFilterChips() {
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: OwnerSpacing.md,
        vertical: OwnerSpacing.sm,
      ),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: Row(
          children: [
            _FilterChip(
              label: 'الكل',
              isActive: _activeFilter == null,
              onTap: () => setState(() => _activeFilter = null),
            ),
            const SizedBox(width: OwnerSpacing.xs),
            _FilterChip(
              label: 'مدفوع',
              isActive: _activeFilter == TenantPaymentStatus.paid,
              color: OwnerColors.lightSuccess,
              onTap: () => setState(() => _activeFilter =
                  _activeFilter == TenantPaymentStatus.paid
                      ? null
                      : TenantPaymentStatus.paid),
            ),
            const SizedBox(width: OwnerSpacing.xs),
            _FilterChip(
              label: 'جزئي',
              isActive: _activeFilter == TenantPaymentStatus.partial,
              color: OwnerColors.lightAccent,
              onTap: () => setState(() => _activeFilter =
                  _activeFilter == TenantPaymentStatus.partial
                      ? null
                      : TenantPaymentStatus.partial),
            ),
            const SizedBox(width: OwnerSpacing.xs),
            _FilterChip(
              label: 'قيد الانتظار',
              isActive: _activeFilter == TenantPaymentStatus.pending,
              color: OwnerColors.lightPrimary,
              onTap: () => setState(() => _activeFilter =
                  _activeFilter == TenantPaymentStatus.pending
                      ? null
                      : TenantPaymentStatus.pending),
            ),
            const SizedBox(width: OwnerSpacing.xs),
            _FilterChip(
              label: 'متأخر',
              isActive: _activeFilter == TenantPaymentStatus.late,
              color: OwnerColors.lightError,
              onTap: () => setState(() => _activeFilter =
                  _activeFilter == TenantPaymentStatus.late
                      ? null
                      : TenantPaymentStatus.late),
            ),
          ],
        ),
      ),
    );
  }

  void _showFilterSheet() {
    showModalBottomSheet(
      context: context,
      backgroundColor: OwnerColors.lightSurface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(
          top: Radius.circular(OwnerRadii.lg),
        ),
      ),
      builder: (_) => Directionality(
        textDirection: ui.TextDirection.rtl,
        child: Padding(
          padding: const EdgeInsets.all(OwnerSpacing.lg),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'تصفية حسب حالة الدفع',
                style: TextStyle(
                  fontSize: 17,
                  fontWeight: FontWeight.w700,
                  color: OwnerColors.lightPrimaryText,
                ),
              ),
              const SizedBox(height: OwnerSpacing.md),
              _buildSheetOption(null, 'الكل', Icons.grid_view_rounded,
                  OwnerColors.lightSecondaryText),
              _buildSheetOption(TenantPaymentStatus.paid, 'مدفوع',
                  Icons.check_circle_rounded, OwnerColors.lightSuccess),
              _buildSheetOption(TenantPaymentStatus.partial, 'جزئي',
                  Icons.pending_rounded, OwnerColors.lightAccent),
              _buildSheetOption(TenantPaymentStatus.pending, 'قيد الانتظار',
                  Icons.hourglass_bottom_rounded, OwnerColors.lightPrimary),
              _buildSheetOption(TenantPaymentStatus.late, 'متأخر',
                  Icons.error_outline_rounded, OwnerColors.lightError),
              const SizedBox(height: OwnerSpacing.md),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSheetOption(
    TenantPaymentStatus? status,
    String label,
    IconData icon,
    Color color,
  ) {
    final isActive = _activeFilter == status;
    return ListTile(
      contentPadding: EdgeInsets.zero,
      leading: Container(
        width: 36,
        height: 36,
        decoration: BoxDecoration(
          color: color.withOpacity(0.1),
          borderRadius: BorderRadius.circular(OwnerRadii.sm),
        ),
        child: Icon(icon, color: color, size: 18),
      ),
      title: Text(
        label,
        style: TextStyle(
          fontSize: 14,
          fontWeight: isActive ? FontWeight.w700 : FontWeight.w500,
          color: isActive ? color : OwnerColors.lightPrimaryText,
        ),
      ),
      trailing: isActive
          ? Icon(Icons.check_rounded, color: color, size: 20)
          : null,
      onTap: () {
        setState(() => _activeFilter = status);
        Navigator.pop(context);
      },
    );
  }

  Widget _buildError(String message) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(OwnerSpacing.lg),
        child: Text(
          'خطأ في تحميل البيانات: $message',
          textAlign: TextAlign.center,
          style: const TextStyle(color: OwnerColors.lightError, fontSize: 14),
        ),
      ),
    );
  }
}

// ─── Small reusable widgets ───────────────────────────────────────────────────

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

class _StatCard extends StatelessWidget {
  final String label;
  final String amount;
  final Color color;
  final String? subtitleLine1;
  final String? subtitleLine2;
  final bool fullWidth;

  const _StatCard({
    required this.label,
    required this.amount,
    required this.color,
    this.subtitleLine1,
    this.subtitleLine2,
    this.fullWidth = false,
  });

  @override
  Widget build(BuildContext context) {
    // The screen wraps everything in Directionality(rtl).
    // In RTL: CrossAxisAlignment.start = visual RIGHT, .end = visual LEFT.
    // We want visual right → use .start everywhere.
    return Container(
      width: fullWidth ? double.infinity : null,
      padding: EdgeInsets.symmetric(
        horizontal: OwnerSpacing.md,
        vertical: fullWidth ? OwnerSpacing.sm + 2 : OwnerSpacing.md,
      ),
      decoration: BoxDecoration(
        color: color.withOpacity(0.06),
        borderRadius: OwnerRadii.mdRadius,
        border: Border.all(color: color.withOpacity(0.25), width: 1),
      ),
      child: fullWidth
          ? Row(
              mainAxisAlignment: MainAxisAlignment.start,
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                // RTL start = visual right: label+amount on the RIGHT side
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    _LabelRow(label: label, color: color),
                    const SizedBox(height: 4),
                    Text(
                      amount,
                      style: TextStyle(
                        fontSize: 17,
                        fontWeight: FontWeight.w800,
                        color: color,
                        height: 1.1,
                        letterSpacing: -0.3,
                      ),
                    ),
                  ],
                ),
                const Spacer(),
                // Subtitle lines on the LEFT side (RTL end)
                if (subtitleLine1 != null || subtitleLine2 != null)
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      if (subtitleLine1 != null)
                        Text(
                          subtitleLine1!,
                          style: TextStyle(
                            fontSize: 10,
                            height: 1.4,
                            color: OwnerColors.lightSecondaryText,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      if (subtitleLine2 != null)
                        Text(
                          subtitleLine2!,
                          style: TextStyle(
                            fontSize: 10,
                            height: 1.4,
                            color: OwnerColors.lightSecondaryText,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                    ],
                  ),
              ],
            )
          : Column(
              // RTL start = visual right
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                _LabelRow(label: label, color: color),
                const SizedBox(height: 6),
                Text(
                  amount,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                    color: color,
                    height: 1.1,
                    letterSpacing: -0.3,
                  ),
                ),
              ],
            ),
    );
  }
}

class _LabelRow extends StatelessWidget {
  final String label;
  final Color color;
  const _LabelRow({required this.label, required this.color});

  @override
  Widget build(BuildContext context) {
    // In RTL row, first child renders at visual right → dot first, then label.
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 6,
          height: 6,
          decoration: BoxDecoration(color: color, shape: BoxShape.circle),
        ),
        const SizedBox(width: 4),
        Text(
          label,
          style: TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.w600,
            color: color.withOpacity(0.85),
            height: 1.2,
          ),
        ),
      ],
    );
  }
}

class _FilterChip extends StatelessWidget {
  final String label;
  final bool isActive;
  final Color? color;
  final VoidCallback onTap;

  const _FilterChip({
    required this.label,
    required this.isActive,
    required this.onTap,
    this.color,
  });

  @override
  Widget build(BuildContext context) {
    final activeColor = color ?? OwnerColors.lightPrimary;
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        padding: const EdgeInsets.symmetric(
          horizontal: OwnerSpacing.sm + 4,
          vertical: OwnerSpacing.xs + 2,
        ),
        decoration: BoxDecoration(
          color: isActive ? activeColor : OwnerColors.lightSurface,
          borderRadius: BorderRadius.circular(OwnerRadii.full),
          border: Border.all(
            color: isActive ? activeColor : OwnerColors.lightDivider,
            width: 1,
          ),
          boxShadow: isActive ? OwnerShadows.sm : null,
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: isActive ? Colors.white : OwnerColors.lightSecondaryText,
            height: 1.2,
          ),
        ),
      ),
    );
  }
}
