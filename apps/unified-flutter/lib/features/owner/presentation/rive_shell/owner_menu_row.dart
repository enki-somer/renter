import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:rive/rive.dart';

import 'package:almalakya_mobile/core/theme/app_colors.dart';

import 'owner_menu_item.dart';
import 'owner_rive_assets.dart';

class OwnerMenuRow extends StatelessWidget {
  const OwnerMenuRow({
    super.key,
    required this.menu,
    this.selectedMenu = '',
    this.onMenuPress,
  });

  final OwnerMenuItemModel menu;
  final String selectedMenu;
  final VoidCallback? onMenuPress;

  void _onMenuIconInit(Artboard artboard) {
    final controller = StateMachineController.fromArtboard(
      artboard,
      menu.riveIcon.stateMachine,
    );
    artboard.addController(controller!);
    menu.riveIcon.status = controller.findInput<bool>('active') as SMIBool;
  }

  void _onMenuPressed() {
    if (selectedMenu != menu.title) {
      onMenuPress?.call();
      menu.riveIcon.status?.change(true);
      Future.delayed(const Duration(seconds: 1), () {
        menu.riveIcon.status?.change(false);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        AnimatedContainer(
          duration: const Duration(milliseconds: 300),
          width: selectedMenu == menu.title ? 288 - 16 : 0,
          height: 56,
          curve: const Cubic(0.2, 0.8, 0.2, 1),
          decoration: BoxDecoration(
            color: AppColors.lightPrimary,
            borderRadius: BorderRadius.circular(10),
          ),
        ),
        CupertinoButton(
          padding: const EdgeInsets.all(12),
          pressedOpacity: 1,
          onPressed: _onMenuPressed,
          child: Row(
            children: [
              SizedBox(
                width: 32,
                height: 32,
                child: Opacity(
                  opacity: 0.6,
                  child: menu.riveIcon.fallbackIcon != null
                      ? Icon(
                          menu.riveIcon.fallbackIcon!,
                          color: Colors.white,
                          size: 22,
                        )
                      : RiveAnimation.asset(
                          menu.riveIcon.rivAssetPath ?? OwnerRiveAssets.iconsRiv,
                          stateMachines: [menu.riveIcon.stateMachine],
                          artboard: menu.riveIcon.artboard,
                          onInit: _onMenuIconInit,
                        ),
                ),
              ),
              const SizedBox(width: 14),
              Text(
                menu.title,
                style: const TextStyle(
                  color: Colors.white,
                  fontFamily: 'Cairo',
                  fontWeight: FontWeight.w600,
                  fontSize: 17,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class OwnerMenuButtonSection extends StatelessWidget {
  const OwnerMenuButtonSection({
    super.key,
    required this.title,
    required this.menuIcons,
    this.selectedMenu = '',
    this.onMenuPress,
  });

  final String title;
  final String selectedMenu;
  final List<OwnerMenuItemModel> menuIcons;
  final void Function(OwnerMenuItemModel menu)? onMenuPress;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(left: 24, right: 24, top: 40, bottom: 8),
          child: Text(
            title,
            style: TextStyle(
              color: Colors.white.withOpacity(0.7),
              fontSize: 15,
              fontFamily: 'Cairo',
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        Container(
          margin: const EdgeInsets.all(8),
          child: Column(
            children: [
              for (final menu in menuIcons) ...[
                Divider(
                  color: Colors.white.withOpacity(0.1),
                  thickness: 1,
                  height: 1,
                  indent: 16,
                  endIndent: 16,
                ),
                OwnerMenuRow(
                  menu: menu,
                  selectedMenu: selectedMenu,
                  onMenuPress: () => onMenuPress?.call(menu),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }
}
