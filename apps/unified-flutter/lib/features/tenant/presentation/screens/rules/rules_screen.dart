import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';

class RulesScreen extends ConsumerWidget {
  const RulesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final rulesAsync = ref.watch(buildingRulesProvider);
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );

    return Scaffold(
      appBar: AppBar(title: const Text('Building Rules')),
      body: rulesAsync.when(
        data: (rules) {
          if (rules.isEmpty) {
            return Padding(
              padding: EdgeInsets.only(bottom: safeArea.bottom + 100),
              child: const Center(child: Text('No rules found')),
            );
          }

          // Group rules by section
          final Map<String, List<dynamic>> groupedRules = {};
          for (var rule in rules) {
            if (!groupedRules.containsKey(rule.section)) {
              groupedRules[rule.section] = [];
            }
            groupedRules[rule.section]!.add(rule);
          }

          return ListView.builder(
            padding: EdgeInsets.only(
              left: 16.0,
              right: 16.0,
              top: 16.0,
              bottom: safeArea.bottom + 100,
            ),
            itemCount: groupedRules.length,
            itemBuilder: (context, index) {
              final section = groupedRules.keys.elementAt(index);
              final sectionRules = groupedRules[section]!;

              return Card(
                margin: const EdgeInsets.only(bottom: 8),
                child: ExpansionTile(
                  title: Text(section.toUpperCase()),
                  children: sectionRules.map((rule) {
                    return ListTile(
                      title: Text(rule.titleAr ?? rule.title ?? ''),
                      subtitle: Text(rule.contentAr ?? rule.content ?? ''),
                    );
                  }).toList(),
                ),
              );
            },
          );
        },
        loading: () => Padding(
          padding: EdgeInsets.only(bottom: safeArea.bottom + 100),
          child: const Center(child: CircularProgressIndicator()),
        ),
        error: (error, stack) => Padding(
          padding: EdgeInsets.only(bottom: safeArea.bottom + 100),
          child: Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text('Error: ${error.toString()}'),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: () => ref.refresh(buildingRulesProvider),
                  child: const Text('Retry'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
