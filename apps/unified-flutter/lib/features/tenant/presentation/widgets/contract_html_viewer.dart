import 'package:flutter/material.dart';
import 'package:flutter_widget_from_html/flutter_widget_from_html.dart';

class ContractHTMLViewer extends StatelessWidget {
  final String htmlContent;

  const ContractHTMLViewer({
    super.key,
    required this.htmlContent,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Container(
        padding: const EdgeInsets.all(16.0),
        child: HtmlWidget(
          htmlContent,
          textStyle: TextStyle(
            fontSize: 14,
            color: theme.textTheme.bodyMedium?.color,
            height: 1.6,
          ),
          customStylesBuilder: (element) {
            // Ensure proper styling for mobile
            return {
              'body': 'margin: 0; padding: 0;',
              'p': 'margin: 8px 0;',
              'h1, h2, h3, h4, h5, h6': 'margin: 16px 0 8px 0;',
              'table': 'width: 100%; border-collapse: collapse;',
              'td, th': 'padding: 8px; border: 1px solid #ddd;',
            };
          },
        ),
      ),
    );
  }
}
