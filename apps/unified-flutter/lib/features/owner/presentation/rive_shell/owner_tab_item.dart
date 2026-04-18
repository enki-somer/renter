import 'package:flutter/material.dart';
import 'package:rive/rive.dart';

import 'owner_rive_assets.dart';

/// One Rive artboard + state machine used by the bottom tab bar (order matches sample).
class OwnerRiveTabIcon {
  OwnerRiveTabIcon({
    this.stateMachine = '',
    this.artboard = '',
    this.rivAssetPath,
    this.status,
    this.fallbackIcon,
  });

  UniqueKey? id = UniqueKey();
  String stateMachine;
  String artboard;

  /// When null, [OwnerRiveAssets.iconsRiv] is used.
  String? rivAssetPath;

  SMIBool? status;

  /// When set, render a Flutter [Icon] instead of a Rive animation.
  IconData? fallbackIcon;

  /// HOME→نظرة عامة, BUILDINGS→المباني, TIMER→الإيصالات, CHART→تقارير المالية, USER→الملف الشخصي
  static List<OwnerRiveTabIcon> bottomBarIcons = [
    OwnerRiveTabIcon(
      stateMachine: 'HOME_interactivity',
      artboard: 'HOME',
      fallbackIcon: Icons.dashboard_rounded,
    ),
    OwnerRiveTabIcon(
      stateMachine: 'HOME_interactivity',
      artboard: 'HOME 5',
      rivAssetPath: OwnerRiveAssets.icons2Riv,
    ),
    OwnerRiveTabIcon(
      stateMachine: 'TIMER_Interactivity',
      artboard: 'TIMER',
    ),
    OwnerRiveTabIcon(
      stateMachine: 'BELL_Interactivity',
      artboard: 'BELL',
      fallbackIcon: Icons.bar_chart,
    ),
    OwnerRiveTabIcon(
      stateMachine: 'USER_Interactivity',
      artboard: 'USER',
    ),
  ];
}
