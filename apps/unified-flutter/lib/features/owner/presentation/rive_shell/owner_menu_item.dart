import 'package:flutter/material.dart';
import 'owner_tab_item.dart';

/// Side menu row: label + Rive icon reference (same [icons.riv] as tabs).
class OwnerMenuItemModel {
  OwnerMenuItemModel({
    this.id,
    this.title = '',
    required this.riveIcon,
  });

  UniqueKey? id = UniqueKey();
  String title;
  OwnerRiveTabIcon riveIcon;

  static List<OwnerMenuItemModel> navigationItems = [
    OwnerMenuItemModel(
      title: 'لوحة التحكم',
      riveIcon: OwnerRiveTabIcon(
        stateMachine: 'HOME_interactivity',
        artboard: 'HOME',
      ),
    ),
    OwnerMenuItemModel(
      title: 'المباني',
      riveIcon: OwnerRiveTabIcon(
        stateMachine: 'SEARCH_Interactivity',
        artboard: 'SEARCH',
      ),
    ),
    OwnerMenuItemModel(
      title: 'الإيصالات',
      riveIcon: OwnerRiveTabIcon(
        stateMachine: 'STAR_Interactivity',
        artboard: 'LIKE/STAR',
      ),
    ),
    OwnerMenuItemModel(
      title: 'المصروفات',
      riveIcon: OwnerRiveTabIcon(
        stateMachine: 'CHAT_Interactivity',
        artboard: 'CHAT',
        fallbackIcon: Icons.account_balance_wallet,
      ),
    ),
  ];

  static List<OwnerMenuItemModel> moreItems = [
    OwnerMenuItemModel(
      title: 'تقارير المالية',
      riveIcon: OwnerRiveTabIcon(
        stateMachine: 'TIMER_Interactivity',
        artboard: 'TIMER',
        fallbackIcon: Icons.bar_chart,
      ),
    ),
    OwnerMenuItemModel(
      title: 'الشكاوى',
      riveIcon: OwnerRiveTabIcon(
        stateMachine: 'BELL_Interactivity',
        artboard: 'BELL',
      ),
    ),
    OwnerMenuItemModel(
      title: 'التأمينات',
      riveIcon: OwnerRiveTabIcon(
        stateMachine: 'USER_Interactivity',
        artboard: 'USER',
        fallbackIcon: Icons.shield,
      ),
    ),
    OwnerMenuItemModel(
      title: 'تفاصيل فسخ العقد',
      riveIcon: OwnerRiveTabIcon(
        stateMachine: 'STAR_Interactivity',
        artboard: 'LIKE/STAR',
        fallbackIcon: Icons.description,
      ),
    ),
  ];

  static List<OwnerMenuItemModel> themeItems = [
    OwnerMenuItemModel(
      title: 'الوضع الداكن',
      riveIcon: OwnerRiveTabIcon(
        stateMachine: 'SETTINGS_Interactivity',
        artboard: 'SETTINGS',
      ),
    ),
  ];
}
