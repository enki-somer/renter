import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:rive/rive.dart' hide LinearGradient;

import 'package:almalakya_mobile/core/auth/auth_provider.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';
import 'package:almalakya_mobile/shared/widgets/bottom_tab_bar.dart';

import '../providers/owner_providers.dart';
import '../rive_shell/owner_rive_assets.dart';
import '../rive_shell/owner_rive_side_menu.dart';
import '../rive_shell/owner_rive_tab_bar.dart';
import '../rive_shell/owner_rive_theme.dart';
import '../rive_shell/owner_side_menu_action.dart';
import '../widgets/dashboard_filter_header.dart';
import '../widgets/owner_notification_panel.dart';
import '../widgets/profile_top_bar.dart';
import '../widgets/tabs/my_buildings_tab.dart';
import '../widgets/tabs/expense_tracking_tab.dart';
import '../widgets/tabs/insurance_deposits_tab.dart';
import '../widgets/tabs/premium_overview_tab.dart';
import '../widgets/receipts/receipts_screen.dart';
import 'financial_report_screen.dart';
import 'lease_refund_deduction_screen.dart';
import 'owner_complaints_screen.dart';
import 'owner_profile_screen.dart';
class OwnerHomeScreen extends ConsumerStatefulWidget {
  const OwnerHomeScreen({super.key});

  @override
  ConsumerState<OwnerHomeScreen> createState() => _OwnerHomeScreenState();
}

class _OwnerHomeScreenState extends ConsumerState<OwnerHomeScreen>
    with TickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _sidebarAnim;

  SMIBool? _menuBtn;
  bool _menuBtnReady = false;

  OwnerTabType _activeTab = OwnerTabType.overview;

  final springDesc = const SpringDescription(
    mass: 0.1,
    stiffness: 40,
    damping: 5,
  );

  void _onMenuIconInit(Artboard artboard) {
    final controller =
        StateMachineController.fromArtboard(artboard, 'State Machine');
    artboard.addController(controller!);
    _menuBtn = controller.findInput<bool>('isOpen') as SMIBool;
    _menuBtn!.value = true;
    _menuBtnReady = true;
  }

  void _toggleSidebar() {
    if (!_menuBtnReady || _menuBtn == null) {
      return;
    }
    if (_menuBtn!.value) {
      final springAnim = SpringSimulation(springDesc, 0, 1, 0);
      _animationController.animateWith(springAnim);
    } else {
      _animationController.reverse();
    }
    _menuBtn!.change(!_menuBtn!.value);

    SystemChrome.setSystemUIOverlayStyle(
      _menuBtn!.value ? SystemUiOverlayStyle.dark : SystemUiOverlayStyle.light,
    );
  }

  void _onTabChanged(OwnerTabType tab) {
    setState(() {
      _activeTab = tab;
    });
  }

  void _switchToBuildingsTab() {
    _onTabChanged(OwnerTabType.buildings);
  }

  int _bottomBarSelectedIndex(OwnerTabType tab) {
    switch (tab) {
      case OwnerTabType.overview:
        return 0;
      case OwnerTabType.buildings:
        return 1;
      case OwnerTabType.receipts:
        return 2;
      case OwnerTabType.activity:
        return 3;
      case OwnerTabType.expenses:
      case OwnerTabType.insurances:
        return -1;
    }
  }

  String _menuTitleForTab(OwnerTabType tab) {
    switch (tab) {
      case OwnerTabType.overview:
        return 'لوحة التحكم';
      case OwnerTabType.buildings:
        return 'محفظة الحصص العقارية';
      case OwnerTabType.receipts:
        return 'الإيصالات';
      case OwnerTabType.expenses:
        return 'المصروفات';
      case OwnerTabType.activity:
        return 'تقارير المالية';
      case OwnerTabType.insurances:
        return 'التأمينات';
    }
  }

  void _onBottomMainTab(int index) {
    switch (index) {
      case 0:
        _onTabChanged(OwnerTabType.overview);
        break;
      case 1:
        _onTabChanged(OwnerTabType.buildings);
        break;
      case 2:
        _onTabChanged(OwnerTabType.receipts);
        break;
      case 3:
        _onTabChanged(OwnerTabType.activity);
        break;
    }
  }

  void _onSideMenu(OwnerSideMenuAction action) {
    switch (action) {
      case OwnerSideMenuAction.overview:
        _onTabChanged(OwnerTabType.overview);
        break;
      case OwnerSideMenuAction.buildings:
        _onTabChanged(OwnerTabType.buildings);
        break;
      case OwnerSideMenuAction.receipts:
        _onTabChanged(OwnerTabType.receipts);
        break;
      case OwnerSideMenuAction.expenses:
        _onTabChanged(OwnerTabType.expenses);
        break;
      case OwnerSideMenuAction.activity:
        _onTabChanged(OwnerTabType.activity);
        break;
      case OwnerSideMenuAction.insurances:
        _onTabChanged(OwnerTabType.insurances);
        break;
      case OwnerSideMenuAction.complaints:
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) => const OwnerComplaintsScreen(),
          ),
        );
        break;
      case OwnerSideMenuAction.leaseRefundDeduction:
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) => const LeaseRefundDeductionScreen(),
          ),
        );
        break;
    }
    if (_animationController.value > 0.5) {
      _toggleSidebar();
    }
  }

  Widget _buildCurrentTab() {
    Widget tabWidget;
    switch (_activeTab) {
      case OwnerTabType.overview:
        tabWidget = PremiumOverviewTab(
          onNavigateToBuildings: _switchToBuildingsTab,
        );
        break;
      case OwnerTabType.buildings:
        tabWidget = const MyBuildingsTab();
        break;
      case OwnerTabType.receipts:
        tabWidget = const ReceiptsScreen();
        break;
      case OwnerTabType.expenses:
        tabWidget = const ExpenseTrackingTab();
        break;
      case OwnerTabType.activity:
        tabWidget = const FinancialReportScreen();
        break;
      case OwnerTabType.insurances:
        tabWidget = InsuranceDepositsTab(
          onBack: () => _onTabChanged(OwnerTabType.overview),
        );
        break;
    }

    return KeyedSubtree(
      key: ValueKey(_activeTab),
      child: tabWidget,
    );
  }

  Widget _buildTabBody() {
    final isRtl = Directionality.of(context) == TextDirection.rtl;
    final authState = ref.watch(authStateProvider);
    final unreadCountAsync = ref.watch(unreadCountProvider);
    final unreadCount = unreadCountAsync.valueOrNull ?? 0;
    final profileAsync = ref.watch(ownerProfileProvider);
    final profile = profileAsync.valueOrNull;
    final ownerName = profile?['name'] ?? authState.user?.name;
    final avatarUrl = profile?['profile_picture'];

    return Column(
      children: [
        if (_activeTab != OwnerTabType.overview &&
            _activeTab != OwnerTabType.receipts &&
            _activeTab != OwnerTabType.buildings &&
            _activeTab != OwnerTabType.expenses &&
            _activeTab != OwnerTabType.activity &&
            _activeTab != OwnerTabType.insurances)
          ProfileTopBar(
            ownerName: ownerName,
            avatarUrl: avatarUrl,
            notificationCount: unreadCount,
            onProfileTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (context) => const OwnerProfileScreen(),
                ),
              );
            },
            onNotificationTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (context) => const OwnerNotificationPanel(),
                ),
              );
            },
          ),
        if (_activeTab != OwnerTabType.overview &&
            _activeTab != OwnerTabType.receipts &&
            _activeTab != OwnerTabType.buildings &&
            _activeTab != OwnerTabType.expenses &&
            _activeTab != OwnerTabType.activity &&
            _activeTab != OwnerTabType.insurances)
          const DashboardFilterHeader(),
        Expanded(
          child: AnimatedSwitcher(
            duration: AppOwnerExtensions.durationNormal,
            switchInCurve: AppOwnerExtensions.standardCurve,
            switchOutCurve: AppOwnerExtensions.standardCurve,
            transitionBuilder: (Widget child, Animation<double> animation) {
              return FadeTransition(
                opacity: animation,
                child: SlideTransition(
                  position: Tween<Offset>(
                    begin: Offset(isRtl ? -0.05 : 0.05, 0.0),
                    end: Offset.zero,
                  ).animate(
                    CurvedAnimation(
                      parent: animation,
                      curve: AppOwnerExtensions.standardCurve,
                    ),
                  ),
                  child: child,
                ),
              );
            },
            child: _buildCurrentTab(),
          ),
        ),
      ],
    );
  }

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: const Duration(milliseconds: 200),
      upperBound: 1,
      vsync: this,
    );

    _sidebarAnim = Tween<double>(begin: 0, end: 1).animate(
      CurvedAnimation(
        parent: _animationController,
        curve: Curves.linear,
      ),
    );
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authStateProvider);
    final profileAsync = ref.watch(ownerProfileProvider);
    final profile = profileAsync.valueOrNull;
    final ownerName = profile?['name'] ?? authState.user?.name;
    final avatarUrl = profile?['profile_picture'];

    // Rive shell transforms assume LTR (sample origin). App locale is RTL; isolating LTR
    // here avoids mirrored translations and keeps menu/content aligned.
    return Directionality(
      textDirection: TextDirection.ltr,
      child: Scaffold(
        extendBody: true,
        body: Stack(
          children: [
            Positioned(
              child: Container(color: OwnerRiveShellColors.shellBackground),
            ),
            RepaintBoundary(
              child: AnimatedBuilder(
                animation: _sidebarAnim,
                builder: (BuildContext context, Widget? child) {
                  return Transform(
                    alignment: Alignment.center,
                    transform: Matrix4.identity()
                      ..setEntry(3, 2, 0.001)
                      ..rotateY(((1 - _sidebarAnim.value) * 30) * math.pi / 180)
                      ..translate((1 - _sidebarAnim.value) * 300.0),
                    child: child,
                  );
                },
                child: FadeTransition(
                  opacity: _sidebarAnim,
                  child: Align(
                    alignment: Alignment.topRight,
                    child: Directionality(
                      textDirection: TextDirection.rtl,
                      child: OwnerRiveSideMenu(
                        ownerName: ownerName,
                        avatarUrl: avatarUrl,
                        selectedMenuTitle: _menuTitleForTab(_activeTab),
                        onAction: _onSideMenu,
                        onLogout: () async {
                          await ref.read(authStateProvider.notifier).logout();
                        },
                      ),
                    ),
                  ),
                ),
              ),
            ),
            RepaintBoundary(
              child: AnimatedBuilder(
                animation: _sidebarAnim,
                builder: (context, child) {
                  return Transform.scale(
                    scale: 1 - _sidebarAnim.value * 0.1,
                    child: Transform.translate(
                      offset: Offset(_sidebarAnim.value * -265, 0),
                      child: Transform(
                        alignment: Alignment.center,
                        transform: Matrix4.identity()
                          ..setEntry(3, 2, 0.001)
                          ..rotateY((_sidebarAnim.value * -30) * math.pi / 180),
                        child: child,
                      ),
                    ),
                  );
                },
                child: Container(
                  clipBehavior: Clip.hardEdge,
                  decoration: BoxDecoration(
                    color: AppColors.lightBackground,
                    borderRadius: BorderRadius.circular(30),
                  ),
                  child: Directionality(
                    textDirection: TextDirection.rtl,
                    child: _buildTabBody(),
                  ),
                ),
              ),
            ),
          if (_activeTab != OwnerTabType.insurances)
            RepaintBoundary(
              child: AnimatedBuilder(
                animation: _sidebarAnim,
                builder: (context, child) {
                  return SafeArea(
                    child: Row(
                      children: [
                        const Spacer(),
                        child!,
                        SizedBox(width: _sidebarAnim.value * 216),
                      ],
                    ),
                  );
                },
                child: GestureDetector(
                  onTap: _toggleSidebar,
                  child: MouseRegion(
                    cursor: SystemMouseCursors.click,
                    child: Container(
                      width: 44,
                      height: 44,
                      margin: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(22),
                        boxShadow: [
                          BoxShadow(
                            color: OwnerRiveShellColors.shadow.withOpacity(0.2),
                            blurRadius: 5,
                            offset: const Offset(0, 5),
                          ),
                        ],
                      ),
                      child: RiveAnimation.asset(
                        OwnerRiveAssets.menuButtonRiv,
                        stateMachines: const ['State Machine'],
                        animations: const ['open', 'close'],
                        onInit: _onMenuIconInit,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          IgnorePointer(
            ignoring: true,
            child: Align(
              alignment: Alignment.bottomCenter,
              child: AnimatedBuilder(
                animation: _sidebarAnim,
                builder: (context, child) {
                  return Container(
                    height: 150,
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        colors: [
                          OwnerRiveShellColors.shellBackground.withOpacity(0),
                          OwnerRiveShellColors.shellBackground
                              .withOpacity(1 - _sidebarAnim.value),
                        ],
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                      ),
                    ),
                  );
                },
              ),
            ),
          ),
        ],
        ),
        bottomNavigationBar: RepaintBoundary(
          child: AnimatedBuilder(
            animation: _sidebarAnim,
            builder: (context, child) {
              return Transform.translate(
                offset: Offset(0, _sidebarAnim.value * 300),
                child: child,
              );
            },
            child: OwnerRiveTabBar(
              selectedBottomIndex: _bottomBarSelectedIndex(_activeTab),
              onMainTabChanged: _onBottomMainTab,
              onProfileTap: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (context) => const OwnerProfileScreen(),
                  ),
                );
              },
            ),
          ),
        ),
      ),
    );
  }
}
