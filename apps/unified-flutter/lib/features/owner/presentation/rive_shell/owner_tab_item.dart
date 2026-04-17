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
  });

  UniqueKey? id = UniqueKey();
  String stateMachine;
  String artboard;

  /// When null, [OwnerRiveAssets.iconsRiv] is used.
  String? rivAssetPath;

  SMIBool? status;

  /// HOME→نظرة عامة, SEARCH→المباني, TIMER→الإيصالات, BELL→تقارير المالية, USER→الملف الشخصي
  static List<OwnerRiveTabIcon> bottomBarIcons = [
    OwnerRiveTabIcon(
      stateMachine: 'State Machine 1',
      artboard: 'DASHBOARD 3',
      rivAssetPath: OwnerRiveAssets.icons2Riv,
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
    ),
    OwnerRiveTabIcon(
      stateMachine: 'USER_Interactivity',
      artboard: 'USER',
    ),
  ];
}
