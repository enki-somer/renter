import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:rive/rive.dart' hide Image;

import 'owner_menu_item.dart';
import 'owner_menu_row.dart';
import 'owner_rive_assets.dart';
import 'owner_rive_theme.dart';
import 'owner_side_menu_action.dart';

class OwnerRiveSideMenu extends StatefulWidget {
  const OwnerRiveSideMenu({
    super.key,
    required this.ownerName,
    required this.avatarUrl,
    required this.selectedMenuTitle,
    required this.onAction,
    required this.onLogout,
  });

  final String? ownerName;
  final String? avatarUrl;
  final String selectedMenuTitle;
  final void Function(OwnerSideMenuAction action) onAction;
  final VoidCallback onLogout;

  @override
  State<OwnerRiveSideMenu> createState() => _OwnerRiveSideMenuState();
}

bool _isNetworkAvatar(String? url) {
  if (url == null || url.isEmpty) return false;
  return url.startsWith('http://') || url.startsWith('https://');
}

class _OwnerRiveSideMenuState extends State<OwnerRiveSideMenu> {
  final List<OwnerMenuItemModel> _nav = OwnerMenuItemModel.navigationItems;
  final List<OwnerMenuItemModel> _more = OwnerMenuItemModel.moreItems;
  final List<OwnerMenuItemModel> _theme = OwnerMenuItemModel.themeItems;
  bool _isDarkMode = false;

  void _onThemeRiveIconInit(Artboard artboard) {
    final controller = StateMachineController.fromArtboard(
      artboard,
      _theme[0].riveIcon.stateMachine,
    );
    artboard.addController(controller!);
    _theme[0].riveIcon.status = controller.findInput<bool>('active') as SMIBool;
  }

  void _onThemeToggle(bool value) {
    setState(() {
      _isDarkMode = value;
    });
    _theme[0].riveIcon.status?.change(value);
  }

  void _onMenu(OwnerMenuItemModel menu, OwnerSideMenuAction action) {
    widget.onAction(action);
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.only(
        top: MediaQuery.of(context).padding.top,
        bottom: MediaQuery.of(context).padding.bottom - 60,
      ),
      constraints: const BoxConstraints(maxWidth: 288),
      decoration: BoxDecoration(
        color: OwnerRiveShellColors.sideMenuBackground,
        borderRadius: BorderRadius.circular(30),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Visibility(
            visible: false,
            maintainState: true,
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  CircleAvatar(
                    radius: 24,
                    backgroundColor: Colors.white.withOpacity(0.2),
                    foregroundColor: Colors.white,
                    backgroundImage: _isNetworkAvatar(widget.avatarUrl)
                        ? CachedNetworkImageProvider(widget.avatarUrl!)
                        : null,
                    child: !_isNetworkAvatar(widget.avatarUrl)
                        ? const Icon(Icons.person_outline)
                        : null,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          widget.ownerName ?? '—',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 17,
                            fontFamily: 'Cairo',
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                        const SizedBox(height: 2),
                        Text(
                          'مالك',
                          style: TextStyle(
                            color: Colors.white.withOpacity(0.7),
                            fontSize: 15,
                            fontFamily: 'Cairo',
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          Expanded(
            child: SingleChildScrollView(
              child: Column(
                children: [
                  OwnerMenuButtonSection(
                    title: 'التنقل',
                    selectedMenu: widget.selectedMenuTitle,
                    menuIcons: _nav,
                    onMenuPress: (menu) {
                      final i = _nav.indexOf(menu);
                      switch (i) {
                        case 0:
                          _onMenu(menu, OwnerSideMenuAction.overview);
                          break;
                        case 1:
                          _onMenu(menu, OwnerSideMenuAction.buildings);
                          break;
                        case 2:
                          _onMenu(menu, OwnerSideMenuAction.receipts);
                          break;
                        case 3:
                          _onMenu(menu, OwnerSideMenuAction.expenses);
                          break;
                      }
                    },
                  ),
                  OwnerMenuButtonSection(
                    title: 'المزيد',
                    selectedMenu: widget.selectedMenuTitle,
                    menuIcons: _more,
                    onMenuPress: (menu) {
                      final i = _more.indexOf(menu);
                      switch (i) {
                        case 0:
                          _onMenu(menu, OwnerSideMenuAction.activity);
                          break;
                        case 1:
                          _onMenu(menu, OwnerSideMenuAction.complaints);
                          break;
                        case 2:
                          _onMenu(menu, OwnerSideMenuAction.insurances);
                          break;
                        case 3:
                          _onMenu(
                              menu, OwnerSideMenuAction.leaseRefundDeduction);
                          break;
                      }
                    },
                  ),
                ],
              ),
            ),
          ),
          Visibility(
            visible: false,
            maintainState: true,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: Row(
                children: [
                  SizedBox(
                    width: 32,
                    height: 32,
                    child: Opacity(
                      opacity: 0.6,
                      child: RiveAnimation.asset(
                        OwnerRiveAssets.iconsRiv,
                        stateMachines: [_theme[0].riveIcon.stateMachine],
                        artboard: _theme[0].riveIcon.artboard,
                        onInit: _onThemeRiveIconInit,
                      ),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Text(
                      _theme[0].title,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 17,
                        fontFamily: 'Cairo',
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  CupertinoSwitch(
                    value: _isDarkMode,
                    onChanged: _onThemeToggle,
                  ),
                ],
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 12, 20, 20),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Center(
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    child: Image.asset(
                      'assets/images/logo/LOGO.png',
                      width: 72,
                      height: 72,
                      fit: BoxFit.contain,
                      semanticLabel: 'شعار التطبيق',
                    ),
                  ),
                ),
                const Padding(
                  padding: EdgeInsets.only(top: 8),
                  child: Text(
                    'جميع الحقوق محفوظة © 2026 الملكية',
                    style: TextStyle(
                      color: Colors.white,
                      fontFamily: 'Cairo',
                      fontSize: 12,
                      fontWeight: FontWeight.w400,
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: TextButton.icon(
                    onPressed: widget.onLogout,
                    icon: const Icon(Icons.logout, color: Colors.white70),
                    label: const Text(
                      'تسجيل الخروج',
                      style: TextStyle(
                        color: Colors.white,
                        fontFamily: 'Cairo',
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
