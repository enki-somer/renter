import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'owner_home_screen.dart';

/// Prefer [OwnerHomeScreen]; this is a thin alias for any legacy references.
class OwnerDashboardScreen extends ConsumerWidget {
  const OwnerDashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return const OwnerHomeScreen();
  }
}
