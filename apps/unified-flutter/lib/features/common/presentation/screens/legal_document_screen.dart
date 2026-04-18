import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:printing/printing.dart';

import 'package:almalakya_mobile/core/content/legal_malakya.dart';
import 'package:almalakya_mobile/core/services/legal_pdf_service.dart';

class LegalDocumentScreen extends StatefulWidget {
  const LegalDocumentScreen({super.key, required this.kind});

  final LegalDocKind kind;

  @override
  State<LegalDocumentScreen> createState() => _LegalDocumentScreenState();
}

class _LegalDocumentScreenState extends State<LegalDocumentScreen> {
  bool _english = false;
  bool _pdfLoading = false;

  Future<void> _sharePdf() async {
    if (_pdfLoading) return;
    setState(() => _pdfLoading = true);
    try {
      final bytes = await LegalPdfService.buildPdfBytes(widget.kind);
      await Printing.sharePdf(
        bytes: bytes,
        filename: pdfFileName(widget.kind),
      );
    } catch (_) {
      if (!mounted) return;
      final msg = _english
          ? 'Could not generate PDF'
          : 'تعذّر إنشاء ملف PDF';
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
    } finally {
      if (mounted) setState(() => _pdfLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final titles = legalDocTitles(widget.kind);
    final sections = sectionsForKind(widget.kind);
    final title = _english ? titles.en : titles.ar;

    return Directionality(
      textDirection: _english ? TextDirection.ltr : TextDirection.rtl,
      child: Scaffold(
        appBar: AppBar(
          title: Text(title),
          leading: IconButton(
            icon: const Icon(Icons.arrow_back),
            onPressed: () => context.pop(),
          ),
          actions: [
            IconButton(
              tooltip: _english ? 'Download PDF' : 'تنزيل PDF',
              onPressed: _pdfLoading ? null : _sharePdf,
              icon: _pdfLoading
                  ? const SizedBox(
                      width: 22,
                      height: 22,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : const Icon(Icons.picture_as_pdf_outlined),
            ),
          ],
        ),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
              child: SegmentedButton<bool>(
                segments: const [
                  ButtonSegment(value: false, label: Text('العربية')),
                  ButtonSegment(value: true, label: Text('English')),
                ],
                selected: {_english},
                onSelectionChanged: (s) {
                  setState(() => _english = s.first);
                },
              ),
            ),
            Expanded(
              child: ListView.builder(
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
                itemCount: sections.length,
                itemBuilder: (context, index) {
                  final s = sections[index];
                  final sectionTitle = _english ? s.titleEn : s.titleAr;
                  final body = _english ? s.bodyEn : s.bodyAr;
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Text(
                          sectionTitle,
                          style:
                              Theme.of(context).textTheme.titleMedium?.copyWith(
                                    fontWeight: FontWeight.w700,
                                    height: 1.35,
                                  ),
                          textAlign: TextAlign.start,
                        ),
                        const SizedBox(height: 8),
                        Text(
                          body,
                          style:
                              Theme.of(context).textTheme.bodyMedium?.copyWith(
                                    height: 1.55,
                                  ),
                          textAlign: TextAlign.start,
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
