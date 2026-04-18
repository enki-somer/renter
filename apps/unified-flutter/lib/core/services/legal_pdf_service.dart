import 'package:flutter/services.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';

import 'package:almalakya_mobile/core/content/legal_malakya.dart';

/// Bilingual legal PDF: Arabic sections first, then English (same order as web).
class LegalPdfService {
  LegalPdfService._();

  static pw.Font? _regularFont;
  static pw.Font? _boldFont;

  static Future<void> _loadFonts() async {
    if (_regularFont != null) return;
    try {
      final regular = await rootBundle.load('assets/fonts/Cairo-Regular.ttf');
      final bold = await rootBundle.load('assets/fonts/Cairo-Bold.ttf');
      _regularFont = pw.Font.ttf(regular);
      _boldFont = pw.Font.ttf(bold);
    } catch (_) {
      _regularFont = await PdfGoogleFonts.cairoRegular();
      _boldFont = await PdfGoogleFonts.cairoBold();
    }
  }

  static Iterable<pw.Widget> _bodyParagraphs(
    String text,
    pw.Font font, {
    required pw.TextAlign align,
  }) sync* {
    final chunks = text
        .split(RegExp(r'\n\n+'))
        .map((p) => p.trim())
        .where((p) => p.isNotEmpty);
    for (final p in chunks) {
      yield pw.Padding(
        padding: const pw.EdgeInsets.only(bottom: 8),
        child: pw.Text(
          p,
          style: pw.TextStyle(font: font, fontSize: 9, lineSpacing: 1.45),
          textAlign: align,
        ),
      );
    }
  }

  static Future<Uint8List> buildPdfBytes(LegalDocKind kind) async {
    await _loadFonts();
    final regular = _regularFont!;
    final bold = _boldFont ?? regular;
    final titles = legalDocTitles(kind);
    final sections = sectionsForKind(kind);

    const metaAr =
        '$operatorNameAr ($operatorNameEn) — $contactEmail — $contactPhone';
    const metaEn =
        '$operatorNameEn ($operatorNameAr) — $contactEmail — $contactPhone';

    final pdf = pw.Document();

    pdf.addPage(
      pw.MultiPage(
        pageFormat: PdfPageFormat.a4,
        margin: const pw.EdgeInsets.fromLTRB(48, 48, 48, 56),
        build: (context) {
          final children = <pw.Widget>[
            pw.Text(
              titles.ar,
              style: pw.TextStyle(font: bold, fontSize: 16),
              textAlign: pw.TextAlign.right,
            ),
            pw.SizedBox(height: 4),
            pw.Text(
              titles.en,
              style: pw.TextStyle(font: bold, fontSize: 16),
              textAlign: pw.TextAlign.left,
            ),
            pw.SizedBox(height: 12),
            pw.Text(
              metaAr,
              style: pw.TextStyle(font: regular, fontSize: 8, color: PdfColors.grey800),
              textAlign: pw.TextAlign.right,
            ),
            pw.SizedBox(height: 4),
            pw.Text(
              metaEn,
              style: pw.TextStyle(font: regular, fontSize: 8, color: PdfColors.grey800),
              textAlign: pw.TextAlign.left,
            ),
            pw.SizedBox(height: 16),
            pw.Text(
              'النسخة العربية',
              style: pw.TextStyle(font: bold, fontSize: 11),
              textAlign: pw.TextAlign.right,
            ),
            pw.SizedBox(height: 10),
          ];

          for (final s in sections) {
            children.add(
              pw.Text(
                s.titleAr,
                style: pw.TextStyle(font: bold, fontSize: 11),
                textAlign: pw.TextAlign.right,
              ),
            );
            children.addAll(_bodyParagraphs(s.bodyAr, regular, align: pw.TextAlign.right));
          }

          children.add(pw.NewPage());
          children.add(
            pw.Text(
              'English version',
              style: pw.TextStyle(font: bold, fontSize: 11),
              textAlign: pw.TextAlign.left,
            ),
          );
          children.add(pw.SizedBox(height: 10));

          for (final s in sections) {
            children.add(
              pw.Text(
                s.titleEn,
                style: pw.TextStyle(font: bold, fontSize: 11),
                textAlign: pw.TextAlign.left,
              ),
            );
            children.addAll(_bodyParagraphs(s.bodyEn, regular, align: pw.TextAlign.left));
          }

          return children;
        },
      ),
    );

    return pdf.save();
  }
}
