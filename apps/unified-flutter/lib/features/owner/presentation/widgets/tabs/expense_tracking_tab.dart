import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:photo_view/photo_view.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../domain/models/owner_building.dart';
import '../../../domain/models/owner_receipt.dart';
import '../../providers/owner_providers.dart';
import '../owner_building_filter_sheet.dart';
import '../owner_hero_sub_stat.dart';
import '../owner_month_strip.dart';
import '../owner_tab_design.dart';
import '../receipts/expense_receipt_widget.dart';
import '../warm_ripple_card.dart';

// ─────────────────────────────────────────────────────────────────────────────
// Static data — Arabic months + expense categories
// ─────────────────────────────────────────────────────────────────────────────
const _kArabicMonths = [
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
  'ديسمبر',
];

const _kCategories = [
  'الكل',
  'صيانة',
  'نظافة',
  'كهرباء',
  'ماء',
  'أمن',
  'إدارة',
  'أخرى',
];

/// Infer expense category from description text until backend adds an
/// explicit `expense_type` field.
String _inferCategory(OwnerReceipt r) {
  final text = '${r.descriptionAr ?? ''} ${r.description ?? ''}'.toLowerCase();
  if (text.contains('صيانة') ||
      text.contains('maintenance') ||
      text.contains('repair')) return 'صيانة';
  if (text.contains('نظافة') ||
      text.contains('cleaning') ||
      text.contains('تنظيف')) return 'نظافة';
  if (text.contains('كهرباء') || text.contains('electricity')) return 'كهرباء';
  if (text.contains('ماء') || text.contains('water') || text.contains('مياه'))
    return 'ماء';
  if (text.contains('أمن') ||
      text.contains('حراسة') ||
      text.contains('security') ||
      text.contains('guard')) return 'أمن';
  if (text.contains('إدارة') ||
      text.contains('admin') ||
      text.contains('management')) return 'إدارة';
  return 'أخرى';
}

// ─────────────────────────────────────────────────────────────────────────────
// ExpenseTrackingTab
// ─────────────────────────────────────────────────────────────────────────────
class ExpenseTrackingTab extends ConsumerStatefulWidget {
  const ExpenseTrackingTab({super.key});

  @override
  ConsumerState<ExpenseTrackingTab> createState() => _ExpenseTrackingTabState();
}

class _ExpenseTrackingTabState extends ConsumerState<ExpenseTrackingTab> {
  final ScrollController _scroll = ScrollController();
  final ScrollController _monthScroll = ScrollController();

  String? _selectedBuildingId;
  late int _selectedMonth;
  late int _selectedYear;
  String _selectedCategory = 'الكل';

  @override
  void initState() {
    super.initState();
    final now = DateTime.now();
    _selectedMonth = now.month;
    _selectedYear = now.year;

    // Scroll month list to current month after first frame
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_monthScroll.hasClients) {
        _monthScroll.jumpTo(_monthScroll.position.maxScrollExtent);
      }
    });
  }

  @override
  void dispose() {
    _scroll.dispose();
    _monthScroll.dispose();
    super.dispose();
  }

  void _showBuildingFilter(List<OwnerBuilding> buildings) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: OwnerTabDesign.surface,
      shape: const RoundedRectangleBorder(
        borderRadius:
            BorderRadius.vertical(top: Radius.circular(OwnerTabDesign.rLg)),
      ),
      builder: (_) => Directionality(
        textDirection: TextDirection.rtl,
        child: OwnerBuildingFilterSheet(
          buildings: buildings,
          selectedBuildingId: _selectedBuildingId,
          onSelect: (id) {
            setState(() => _selectedBuildingId = id);
            Navigator.of(context).pop();
          },
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    // Buildings (unfiltered) — used only for the filter sheet
    final dashboardAsync = ref.watch(ownerDashboardProvider(DashboardParams()));

    // Expense receipts — filtered by selected month + building
    final expensesAsync = ref.watch(
      ownerExpenseReceiptsProvider(
        ReceiptsParams(
          month: _selectedMonth,
          year: _selectedYear,
          buildingId: _selectedBuildingId,
        ),
      ),
    );

    final buildings = dashboardAsync.valueOrNull?.buildings ?? [];
    final allReceipts = expensesAsync.valueOrNull ?? [];

    // Only approved receipts
    final approvedReceipts =
        allReceipts.where((r) => r.status == 'approved').toList();

    // Category-filtered list for display
    final displayReceipts = _selectedCategory == 'الكل'
        ? approvedReceipts
        : approvedReceipts
            .where((r) => _inferCategory(r) == _selectedCategory)
            .toList();

    // Totals derived from all approved receipts regardless of category chip
    final totalAmount =
        approvedReceipts.fold<double>(0, (s, r) => s + r.amount);
    final totalOwnerShare =
        approvedReceipts.fold<double>(0, (s, r) => s + (r.ownerShare ?? 0));

    // Selected building name (for badge)
    final selectedBuilding = _selectedBuildingId != null
        ? buildings
            .where((b) => b.building.id == _selectedBuildingId)
            .firstOrNull
        : null;

    return Scaffold(
      backgroundColor: OwnerTabDesign.background,
      body: SafeArea(
        bottom: false,
        child: RefreshIndicator(
          color: OwnerTabDesign.accentExpense,
          onRefresh: () async {
            ref.invalidate(ownerExpenseReceiptsProvider);
            ref.invalidate(ownerDashboardProvider);
          },
          child: CustomScrollView(
            controller: _scroll,
            physics: const AlwaysScrollableScrollPhysics(),
            slivers: [
              SliverToBoxAdapter(
                child: _buildTopBar(buildings),
              ),
              SliverToBoxAdapter(
                child: _buildHeroCard(
                  totalAmount: totalAmount,
                  totalOwnerShare: totalOwnerShare,
                  count: approvedReceipts.length,
                  isLoading: expensesAsync.isLoading,
                  buildingName: selectedBuilding?.building.nameAr,
                ),
              ),
              SliverToBoxAdapter(
                child: _buildMonthSelector(),
              ),
              SliverToBoxAdapter(
                child: _buildCategoryChips(),
              ),
              if (expensesAsync.isLoading)
                const SliverToBoxAdapter(
                  child: Padding(
                    padding: EdgeInsets.symmetric(vertical: OwnerTabDesign.xl),
                    child: Center(
                      child: CircularProgressIndicator(
                          color: OwnerTabDesign.accentExpense),
                    ),
                  ),
                )
              else if (expensesAsync.hasError)
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.all(OwnerTabDesign.lg),
                    child: Center(
                      child: Text(
                        'خطأ في تحميل المصروفات',
                        style: ownerTabTajawal(
                            size: 14, color: OwnerTabDesign.accentExpense),
                      ),
                    ),
                  ),
                )
              else if (displayReceipts.isEmpty)
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                        vertical: 48, horizontal: OwnerTabDesign.lg),
                    child: Column(
                      children: [
                        Icon(
                          Icons.receipt_long_outlined,
                          size: 60,
                          color: OwnerTabDesign.divider,
                        ),
                        const SizedBox(height: OwnerTabDesign.md),
                        Text(
                          'لا توجد مصروفات معتمدة',
                          style: ownerTabCairo(
                              size: 15, color: OwnerTabDesign.secondText),
                        ),
                        const SizedBox(height: OwnerTabDesign.sm),
                        Text(
                          'جرّب تغيير الشهر أو العقار',
                          style: ownerTabTajawal(
                              size: 12, color: OwnerTabDesign.secondText),
                        ),
                      ],
                    ),
                  ),
                )
              else
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(
                      OwnerTabDesign.md, 0, OwnerTabDesign.md, 120),
                  sliver: SliverList(
                    delegate: SliverChildBuilderDelegate(
                      (context, i) => _buildExpenseCard(displayReceipts[i]),
                      childCount: displayReceipts.length,
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }

  // ── 1. TOP BAR ──────────────────────────────────────────────────────────────
  Widget _buildTopBar(List<OwnerBuilding> buildings) {
    final hasFilter = _selectedBuildingId != null;
    return Padding(
      padding: const EdgeInsets.fromLTRB(OwnerTabDesign.lg, OwnerTabDesign.md,
          OwnerTabDesign.lg, OwnerTabDesign.md),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          // Blank 44 px — Rive hamburger floats here from owner_home_screen.dart
          const SizedBox(width: 44),

          // Page title
          Text(
            'تتبع المصاريف',
            style: ownerTabCairo(
              size: 20,
              weight: FontWeight.w700,
              color: OwnerTabDesign.primaryText,
              height: 1.3,
            ),
          ),

          // Filter button — shows building list
          GestureDetector(
            onTap: () => _showBuildingFilter(buildings),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 180),
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                color: hasFilter
                    ? OwnerTabDesign.accentExpense.withOpacity(0.10)
                    : OwnerTabDesign.surface,
                borderRadius: BorderRadius.circular(OwnerTabDesign.rSm),
                border: Border.all(
                  color: hasFilter
                      ? OwnerTabDesign.accentExpense
                      : OwnerTabDesign.divider,
                ),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.04),
                    blurRadius: 4,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: Stack(
                alignment: Alignment.center,
                children: [
                  Icon(
                    Icons.tune_rounded,
                    color: hasFilter
                        ? OwnerTabDesign.accentExpense
                        : OwnerTabDesign.secondText,
                    size: 20,
                  ),
                  if (hasFilter)
                    Positioned(
                      top: 9,
                      left: 9,
                      child: Container(
                        width: 7,
                        height: 7,
                        decoration: const BoxDecoration(
                          color: OwnerTabDesign.accentExpense,
                          shape: BoxShape.circle,
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  // ── 2. HERO CARD (crimsonRose — different from indigoViolet on overview) ────
  Widget _buildHeroCard({
    required double totalAmount,
    required double totalOwnerShare,
    required int count,
    required bool isLoading,
    String? buildingName,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: OwnerTabDesign.lg),
      child: Container(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(OwnerTabDesign.rLg),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF7B2D3E).withOpacity(0.22),
              blurRadius: 24,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        child: WarmRippleCard(
          height: 210,
          borderRadius: BorderRadius.circular(OwnerTabDesign.rLg),
          palette: WarmRipplePalette.maroonBeige,
          child: Padding(
            padding: const EdgeInsets.symmetric(
                horizontal: OwnerTabDesign.xl, vertical: OwnerTabDesign.lg),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                // Context badge
                Container(
                  padding: const EdgeInsets.symmetric(
                      horizontal: OwnerTabDesign.md,
                      vertical: OwnerTabDesign.xs),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.15),
                    borderRadius: BorderRadius.circular(9999),
                  ),
                  child: Text(
                    buildingName != null
                        ? '$buildingName · $count إيصال معتمد'
                        : 'جميع العقارات · $count إيصال معتمد',
                    style: ownerTabTajawal(
                      size: 11,
                      weight: FontWeight.w600,
                      color: Colors.white,
                      height: 1.2,
                    ),
                  ),
                ),
                const SizedBox(height: 8),

                // Label
                Text(
                  'إجمالي المصاريف',
                  style: ownerTabCairo(
                    size: 14,
                    weight: FontWeight.w600,
                    color: Colors.white.withOpacity(0.85),
                    height: 1.3,
                  ),
                ),
                const SizedBox(height: 6),

                // Big owner-share amount
                isLoading
                    ? Container(
                        width: 130,
                        height: 36,
                        decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.15),
                          borderRadius:
                              BorderRadius.circular(OwnerTabDesign.rSm),
                        ),
                      )
                    : Text(
                        formatIqd(totalOwnerShare),
                        style: ownerTabCairo(
                          size: 28,
                          weight: FontWeight.w800,
                          color: Colors.white,
                          height: 1.2,
                        ),
                      ),
                const SizedBox(height: 12),

                Divider(
                  color: Colors.white.withOpacity(0.15),
                  indent: 40,
                  endIndent: 40,
                  height: 1,
                ),
                const SizedBox(height: 12),

                // Sub-stats row
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    OwnerHeroSubStat(
                      label: 'إجمالي المصروف',
                      value: formatIqd(totalAmount),
                      isLoading: isLoading,
                    ),
                    Container(
                      height: 28,
                      width: 1,
                      color: Colors.white.withOpacity(0.20),
                      margin: const EdgeInsets.symmetric(
                          horizontal: OwnerTabDesign.lg),
                    ),
                    OwnerHeroSubStat(
                      label: 'حصة المالك',
                      value: formatIqd(totalOwnerShare),
                      isLoading: isLoading,
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  // ── 3. MONTH SELECTOR ───────────────────────────────────────────────────────
  Widget _buildMonthSelector() {
    return OwnerMonthStrip(
      scrollController: _monthScroll,
      selectedMonth: _selectedMonth,
      selectedYear: _selectedYear,
      accentColor: OwnerTabDesign.accentExpense,
      onMonthSelected: (item) {
        setState(() {
          _selectedMonth = item.month;
          _selectedYear = item.year;
        });
      },
    );
  }

  // ── 4. CATEGORY CHIPS ───────────────────────────────────────────────────────
  Widget _buildCategoryChips() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(OwnerTabDesign.lg, OwnerTabDesign.md,
          OwnerTabDesign.lg, OwnerTabDesign.md),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Text(
            'نوع المصروف',
            style: ownerTabTajawal(
              size: 13,
              weight: FontWeight.w600,
              color: OwnerTabDesign.secondText,
            ),
          ),
          const SizedBox(height: OwnerTabDesign.sm),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            reverse: true, // RTL: "الكل" on right
            child: Row(
              children: _kCategories.map((cat) {
                final selected = _selectedCategory == cat;
                return Padding(
                  padding: const EdgeInsets.only(left: OwnerTabDesign.sm),
                  child: GestureDetector(
                    onTap: () => setState(() => _selectedCategory = cat),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 180),
                      padding: const EdgeInsets.symmetric(
                          horizontal: OwnerTabDesign.md, vertical: 6),
                      decoration: BoxDecoration(
                        color: selected
                            ? OwnerTabDesign.accentExpense.withOpacity(0.10)
                            : OwnerTabDesign.surface,
                        borderRadius: BorderRadius.circular(OwnerTabDesign.rSm),
                        border: Border.all(
                          color: selected
                              ? OwnerTabDesign.accentExpense
                              : OwnerTabDesign.divider,
                        ),
                      ),
                      child: Text(
                        cat,
                        style: ownerTabTajawal(
                          size: 12,
                          weight: FontWeight.w600,
                          color: selected
                              ? OwnerTabDesign.accentExpense
                              : OwnerTabDesign.primaryText,
                        ),
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
        ],
      ),
    );
  }

  // ── 5. EXPENSE CARD ─────────────────────────────────────────────────────────
  Widget _buildExpenseCard(OwnerReceipt receipt) {
    final category = _inferCategory(receipt);

    return Padding(
      padding: const EdgeInsets.only(bottom: OwnerTabDesign.md),
      child: Material(
        color: OwnerTabDesign.surface,
        borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
        child: InkWell(
          borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
          onTap: () => Navigator.of(context).push(
            MaterialPageRoute<void>(
              builder: (_) => _ExpenseDetailPage(receipt: receipt),
            ),
          ),
          child: Container(
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
              border: Border.all(color: OwnerTabDesign.divider),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.04),
                  blurRadius: 6,
                  offset: const Offset(0, 2),
                ),
              ],
            ),
            child: Padding(
              padding: const EdgeInsets.all(OwnerTabDesign.md),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  // Header: category badge (right) | amounts (left)
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Amount column (RTL left = visual end)
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            formatIqd(receipt.amount),
                            style: ownerTabCairo(
                              size: 18,
                              weight: FontWeight.w700,
                              color: OwnerTabDesign.accentExpense,
                            ),
                          ),
                          if (receipt.ownerShare != null)
                            Text(
                              'حصتي: ${formatIqd(receipt.ownerShare!)}',
                              style: ownerTabTajawal(
                                  size: 11, color: OwnerTabDesign.secondText),
                            ),
                        ],
                      ),

                      // Category badge (right)
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: OwnerTabDesign.sm,
                            vertical: OwnerTabDesign.xs),
                        decoration: BoxDecoration(
                          color: OwnerTabDesign.accentExpense.withOpacity(0.08),
                          borderRadius:
                              BorderRadius.circular(OwnerTabDesign.rMd),
                          border: Border.all(
                              color: OwnerTabDesign.accentExpense
                                  .withOpacity(0.25)),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(
                              Icons.receipt_long_outlined,
                              size: 13,
                              color: OwnerTabDesign.accentExpense,
                            ),
                            const SizedBox(width: 4),
                            Text(
                              category,
                              style: ownerTabTajawal(
                                size: 11,
                                weight: FontWeight.w600,
                                color: OwnerTabDesign.accentExpense,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),

                  const SizedBox(height: OwnerTabDesign.sm),

                  // Building
                  if (receipt.buildingNameAr != null)
                    _InfoRow(
                      icon: Icons.domain_rounded,
                      text: receipt.buildingNameAr!,
                    ),

                  // Description
                  if (receipt.descriptionAr != null)
                    _InfoRow(
                      icon: Icons.description_outlined,
                      text: receipt.descriptionAr!,
                      maxLines: 2,
                    ),

                  // Collector
                  if (receipt.collectorNameAr != null ||
                      receipt.collectorName != null)
                    _InfoRow(
                      icon: Icons.person_outline_rounded,
                      text: receipt.collectorNameAr ??
                          receipt.collectorName ??
                          '',
                    ),

                  const SizedBox(height: OwnerTabDesign.xs),

                  // Footer row: date | share % | image indicator
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      // Image attachment indicator
                      if (receipt.receiptFileUrl != null &&
                          receipt.receiptFileUrl!.isNotEmpty)
                        Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.image_outlined,
                                size: 14, color: OwnerTabDesign.secondText),
                            const SizedBox(width: 3),
                            Text('وثيقة',
                                style: ownerTabTajawal(
                                    size: 11,
                                    color: OwnerTabDesign.secondText)),
                          ],
                        )
                      else
                        const SizedBox.shrink(),

                      // Date + share%
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          if (receipt.sharePercentage != null)
                            Padding(
                              padding: const EdgeInsets.only(
                                  left: OwnerTabDesign.sm),
                              child: Text(
                                '${receipt.sharePercentage!.toStringAsFixed(1)}%',
                                style: ownerTabTajawal(
                                    size: 11, color: OwnerTabDesign.secondText),
                              ),
                            ),
                          Text(
                            _formatDate(receipt.issuedDate),
                            style: ownerTabTajawal(
                                size: 11, color: OwnerTabDesign.secondText),
                          ),
                          const SizedBox(width: 4),
                          const Icon(Icons.calendar_today_outlined,
                              size: 13, color: OwnerTabDesign.secondText),
                        ],
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  String _formatDate(String dateStr) {
    try {
      final d = DateTime.parse(dateStr);
      return '${d.day} ${_kArabicMonths[d.month - 1]} ${d.year}';
    } catch (_) {
      return dateStr;
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Expense Detail Page — formatted receipt + image viewer
// ─────────────────────────────────────────────────────────────────────────────
class _ExpenseDetailPage extends StatefulWidget {
  final OwnerReceipt receipt;
  const _ExpenseDetailPage({required this.receipt});

  @override
  State<_ExpenseDetailPage> createState() => _ExpenseDetailPageState();
}

class _ExpenseDetailPageState extends State<_ExpenseDetailPage>
    with SingleTickerProviderStateMixin {
  late final TabController _tabController;

  String? get _resolvedDocUrl =>
      ImageUrlUtils.getImageUrl(widget.receipt.receiptFileUrl);

  bool get _hasAttachment => _resolvedDocUrl != null;

  bool _isRasterImage(String url) {
    final lower = url.toLowerCase();
    return lower.contains('.jpg') ||
        lower.contains('.jpeg') ||
        lower.contains('.png') ||
        lower.contains('.gif') ||
        lower.contains('.webp') ||
        !lower.contains('.pdf');
  }

  Future<void> _openInBrowser(String url) async {
    final uri = Uri.parse(url);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
  }

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: _hasAttachment ? 2 : 1, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: OwnerTabDesign.background,
        appBar: AppBar(
          backgroundColor: OwnerTabDesign.surface,
          elevation: 0,
          surfaceTintColor: Colors.transparent,
          automaticallyImplyLeading: false,
          title: Text(
            'تفاصيل المصروف',
            style: ownerTabCairo(
                size: 18,
                weight: FontWeight.w700,
                color: OwnerTabDesign.primaryText),
          ),
          centerTitle: true,
          leading: IconButton(
            icon: const Icon(Icons.close_rounded,
                color: OwnerTabDesign.primaryText),
            onPressed: () => Navigator.of(context).pop(),
          ),
          bottom: _hasAttachment
              ? TabBar(
                  controller: _tabController,
                  labelColor: OwnerTabDesign.accentExpense,
                  unselectedLabelColor: OwnerTabDesign.secondText,
                  indicatorColor: OwnerTabDesign.accentExpense,
                  indicatorWeight: 2,
                  labelStyle: GoogleFonts.tajawal(
                      fontSize: 13, fontWeight: FontWeight.w600),
                  unselectedLabelStyle: GoogleFonts.tajawal(fontSize: 13),
                  tabs: const [
                    Tab(text: 'الإيصال المنسق'),
                    Tab(text: 'وثيقة المصروف'),
                  ],
                )
              : null,
        ),
        body: _hasAttachment
            ? TabBarView(
                controller: _tabController,
                children: [
                  _buildReceiptTab(),
                  _buildImageTab(),
                ],
              )
            : _buildReceiptTab(),
      ),
    );
  }

  Widget _buildReceiptTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(OwnerTabDesign.md),
      child: ExpenseReceiptWidget(receipt: widget.receipt),
    );
  }

  Widget _buildImageTab() {
    final url = _resolvedDocUrl!;
    final heroTag = 'expense_doc_${widget.receipt.id}';

    if (!_isRasterImage(url)) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.picture_as_pdf,
                size: 64, color: OwnerTabDesign.divider),
            const SizedBox(height: OwnerTabDesign.md),
            Text('ملف PDF',
                style: ownerTabTajawal(
                    size: 14, color: OwnerTabDesign.primaryText)),
            const SizedBox(height: OwnerTabDesign.sm),
            ElevatedButton.icon(
              onPressed: () => _openInBrowser(url),
              icon: const Icon(Icons.open_in_new, size: 16),
              label: Text('فتح PDF',
                  style: ownerTabTajawal(
                      size: 13,
                      weight: FontWeight.w600,
                      color: Colors.white)),
              style: ElevatedButton.styleFrom(
                backgroundColor: OwnerTabDesign.accentExpense,
                foregroundColor: Colors.white,
                elevation: 2,
                shape: RoundedRectangleBorder(
                    borderRadius:
                        BorderRadius.circular(OwnerTabDesign.rMd)),
              ),
            ),
          ],
        ),
      );
    }

    return Stack(
      fit: StackFit.expand,
      children: [
        // Zoomable image
        InteractiveViewer(
          minScale: 0.5,
          maxScale: 4.0,
          child: Center(
            child: Hero(
              tag: heroTag,
              child: CachedNetworkImage(
                imageUrl: url,
                fit: BoxFit.contain,
                placeholder: (_, __) => const Center(
                  child: CircularProgressIndicator(
                      color: OwnerTabDesign.accentExpense),
                ),
                errorWidget: (_, __, ___) => Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(Icons.broken_image_outlined,
                        size: 64, color: OwnerTabDesign.divider),
                    const SizedBox(height: OwnerTabDesign.md),
                    Text(
                      'تعذّر تحميل الوثيقة',
                      style: ownerTabTajawal(
                          size: 13, color: OwnerTabDesign.secondText),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),

        // Fullscreen button
        Positioned(
          bottom: 32,
          left: 0,
          right: 0,
          child: Center(
            child: ElevatedButton.icon(
              onPressed: () => Navigator.of(context).push(
                MaterialPageRoute<void>(
                  builder: (_) => _FullscreenImagePage(
                    url: url,
                    heroTag: heroTag,
                  ),
                ),
              ),
              icon: const Icon(Icons.fullscreen_rounded, size: 18),
              label: Text(
                'عرض كامل الشاشة',
                style: ownerTabTajawal(
                    size: 13, weight: FontWeight.w600, color: Colors.white),
              ),
              style: ElevatedButton.styleFrom(
                backgroundColor: OwnerTabDesign.accentExpense,
                foregroundColor: Colors.white,
                elevation: 2,
                padding: const EdgeInsets.symmetric(
                    horizontal: OwnerTabDesign.lg,
                    vertical: OwnerTabDesign.sm + 2),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Fullscreen Image Viewer (PhotoView)
// ─────────────────────────────────────────────────────────────────────────────
class _FullscreenImagePage extends StatelessWidget {
  final String url;
  final String heroTag;
  const _FullscreenImagePage({required this.url, required this.heroTag});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      extendBodyBehindAppBar: true,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.close_rounded, color: Colors.white),
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      body: PhotoView(
        imageProvider: CachedNetworkImageProvider(url),
        heroAttributes: PhotoViewHeroAttributes(tag: heroTag),
        minScale: PhotoViewComputedScale.contained,
        maxScale: PhotoViewComputedScale.covered * 4,
        backgroundDecoration: const BoxDecoration(color: Colors.black),
        loadingBuilder: (_, __) => const Center(
          child: CircularProgressIndicator(color: Colors.white),
        ),
        errorBuilder: (_, __, ___) => Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.broken_image_outlined,
                  size: 72, color: Colors.white38),
              const SizedBox(height: OwnerTabDesign.md),
              Text(
                'تعذّر تحميل الصورة',
                style: GoogleFonts.tajawal(fontSize: 14, color: Colors.white60),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _InfoRow extends StatelessWidget {
  final IconData icon;
  final String text;
  final int maxLines;

  const _InfoRow({
    required this.icon,
    required this.text,
    this.maxLines = 1,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 5),
      child: Row(
        textDirection: TextDirection.rtl,
        children: [
          Icon(icon, size: 15, color: OwnerTabDesign.secondText),
          const SizedBox(width: 5),
          Expanded(
            child: Text(
              text,
              style:
                  ownerTabTajawal(size: 13, color: OwnerTabDesign.primaryText),
              maxLines: maxLines,
              overflow: TextOverflow.ellipsis,
              textDirection: TextDirection.rtl,
            ),
          ),
        ],
      ),
    );
  }
}
