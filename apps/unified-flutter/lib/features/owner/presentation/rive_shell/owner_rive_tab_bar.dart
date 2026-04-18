import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:rive/rive.dart' hide LinearGradient;

import 'owner_rive_assets.dart';
import 'owner_rive_theme.dart';
import 'owner_tab_item.dart';

class OwnerRiveTabBar extends StatefulWidget {
  const OwnerRiveTabBar({
    super.key,
    required this.selectedBottomIndex,
    required this.onMainTabChanged,
    required this.onProfileTap,
    this.onOverviewReselect,
  });

  /// 0–3 = main tabs; -1 = no highlight (side menu only tabs).
  final int selectedBottomIndex;
  final ValueChanged<int> onMainTabChanged;
  final VoidCallback onProfileTap;

  /// Fires when the overview tab (index 0) is pressed while already selected.
  final VoidCallback? onOverviewReselect;

  @override
  State<OwnerRiveTabBar> createState() => _OwnerRiveTabBarState();
}

class _OwnerRiveTabBarState extends State<OwnerRiveTabBar> {
  final List<OwnerRiveTabIcon> _icons = OwnerRiveTabIcon.bottomBarIcons;

  void _onRiveIconInit(Artboard artboard, int index) {
    // Do not pass the same name in RiveAnimation.stateMachines — that already
    // registers a controller; adding another in onInit duplicates the SM and
    // can cause non-stop / broken playback (e.g. custom ICONS2 artboards).
    final controller = StateMachineController.fromArtboard(
      artboard,
      _icons[index].stateMachine,
    );
    artboard.addController(controller!);
    final active = controller.findInput<bool>('active');
    if (active is SMIBool) {
      _icons[index].status = active;
      active.value = false;
    } else {
      _icons[index].status = null;
    }
  }

  void _onTabPress(int index) {
    if (index == 4) {
      widget.onProfileTap();
      _icons[index].status?.change(true);
      Future.delayed(const Duration(seconds: 1), () {
        _icons[index].status?.change(false);
      });
      return;
    }
    if (index == 0 && widget.selectedBottomIndex == 0) {
      widget.onOverviewReselect?.call();
      return;
    }
    if (widget.selectedBottomIndex == index) {
      return;
    }
    widget.onMainTabChanged(index);
    _icons[index].status?.change(true);
    Future.delayed(const Duration(seconds: 1), () {
      _icons[index].status?.change(false);
    });
  }

  @override
  Widget build(BuildContext context) {
    final sel = widget.selectedBottomIndex;

    return SafeArea(
      child: Container(
        margin: const EdgeInsets.fromLTRB(24, 0, 24, 8),
        padding: const EdgeInsets.all(1),
        constraints: const BoxConstraints(maxWidth: 768),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(24),
          gradient: LinearGradient(
            colors: [
              Colors.white.withOpacity(0.5),
              Colors.white.withOpacity(0),
            ],
          ),
        ),
        child: Container(
          clipBehavior: Clip.hardEdge,
          decoration: BoxDecoration(
            color: OwnerRiveShellColors.sideMenuBackground.withOpacity(0.8),
            borderRadius: BorderRadius.circular(24),
            boxShadow: [
              BoxShadow(
                color: OwnerRiveShellColors.sideMenuBackground.withOpacity(0.3),
                blurRadius: 20,
                offset: const Offset(0, 20),
              ),
            ],
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: List.generate(_icons.length, (index) {
              final icon = _icons[index];
              final isSel = sel >= 0 && sel == index;

              return Expanded(
                key: icon.id,
                child: CupertinoButton(
                  padding: const EdgeInsets.all(12),
                  child: AnimatedOpacity(
                    opacity: isSel ? 1 : 0.5,
                    duration: const Duration(milliseconds: 200),
                    child: Stack(
                      clipBehavior: Clip.none,
                      alignment: Alignment.center,
                      children: [
                        Positioned(
                          top: -4,
                          child: AnimatedContainer(
                            duration: const Duration(milliseconds: 200),
                            height: 4,
                            width: isSel ? 20 : 0,
                            decoration: BoxDecoration(
                              color: OwnerRiveShellColors.accent,
                              borderRadius: BorderRadius.circular(2),
                            ),
                          ),
                        ),
                        SizedBox(
                          height: 36,
                          width: 36,
                          child: icon.fallbackIcon != null
                              ? Icon(
                                  icon.fallbackIcon!,
                                  color: Colors.white,
                                  size: 24,
                                )
                              : RiveAnimation.asset(
                                  icon.rivAssetPath ?? OwnerRiveAssets.iconsRiv,
                                  artboard: icon.artboard,
                                  stateMachines: const [],
                                  onInit: (Artboard artboard) {
                                    _onRiveIconInit(artboard, index);
                                  },
                                ),
                        ),
                      ],
                    ),
                  ),
                  onPressed: () => _onTabPress(index),
                ),
              );
            }),
          ),
        ),
      ),
    );
  }
}
