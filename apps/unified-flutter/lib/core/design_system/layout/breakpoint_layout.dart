import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Breakpoint from current width: mobile < 600, tablet 600-840, desktop > 840.
enum AppLayoutBreakpoint { mobile, tablet, desktop }

AppLayoutBreakpoint layoutBreakpoint(double width) {
  if (width >= AppBreakpoint.desktop) return AppLayoutBreakpoint.desktop;
  if (width >= AppBreakpoint.tablet) return AppLayoutBreakpoint.tablet;
  return AppLayoutBreakpoint.mobile;
}

/// Inherited widget to expose current breakpoint to descendants.
class BreakpointProvider extends InheritedWidget {
  const BreakpointProvider({super.key, required this.breakpoint, required super.child});

  final AppLayoutBreakpoint breakpoint;

  static AppLayoutBreakpoint of(BuildContext context) {
    final p = context.dependOnInheritedWidgetOfExactType<BreakpointProvider>();
    return p?.breakpoint ?? AppLayoutBreakpoint.mobile;
  }

  @override
  bool updateShouldNotify(BreakpointProvider oldWidget) =>
      oldWidget.breakpoint != breakpoint;
}
