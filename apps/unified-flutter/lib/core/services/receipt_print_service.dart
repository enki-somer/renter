import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';
import 'package:printing/printing.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/utils/arabic_number_converter.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';

/// Builds and prints an A5 receipt PDF using pw widgets (data-driven, no screenshot).
/// Arabic text is rendered via the bundled Cairo TTF font.
class ReceiptPrintService {
  // ── Font loading ──────────────────────────────────────────────────────────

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
      // Fallback to network-loaded Cairo from Google Fonts
      _regularFont = await PdfGoogleFonts.cairoRegular();
      _boldFont = await PdfGoogleFonts.cairoBold();
    }
  }

  // ── Public API ────────────────────────────────────────────────────────────

  /// Generates and sends an A5 PDF receipt to the system print dialog.
  ///
  /// [receipt]         – top-level receipt map (id, receipt_number, amount,
  ///                     collector_name_ar, issued_date, receipt_data{...})
  /// [unit]            – unit map (unit_number, building_name_ar,
  ///                     renter{name})
  /// [amount]          – collected amount as double
  /// [paymentMethodAr] – Arabic label for the payment method
  /// [isPaid]          – whether to render the paid seal in the PDF footer
  static Future<void> printReceiptFromMaps({
    required Map<String, dynamic> receipt,
    required Map<String, dynamic> unit,
    required double amount,
    required String paymentMethodAr,
    bool isPaid = false,
  }) async {
    await _loadFonts();

    final sealBytes = isPaid
        ? (await rootBundle.load('assets/images/paid-seal.png')).buffer.asUint8List()
        : null;

    final pdf = pw.Document();

    pdf.addPage(
      pw.Page(
        pageFormat: PdfPageFormat.a5,
        margin: const pw.EdgeInsets.all(1.5 * PdfPageFormat.cm),
        textDirection: pw.TextDirection.rtl,
        build: (ctx) => _buildPage(
          ctx: ctx,
          receipt: receipt,
          unit: unit,
          amount: amount,
          paymentMethodAr: paymentMethodAr,
          sealBytes: sealBytes,
        ),
      ),
    );

    await Printing.layoutPdf(onLayout: (_) => pdf.save());
  }

  // ── Page layout ───────────────────────────────────────────────────────────

  static pw.Widget _buildPage({
    required pw.Context ctx,
    required Map<String, dynamic> receipt,
    required Map<String, dynamic> unit,
    required double amount,
    required String paymentMethodAr,
    required Uint8List? sealBytes,
  }) {
    final receiptData = receipt['receipt_data'] as Map<String, dynamic>?;
    final isInsurance = receiptData?['payment_type'] == 'insurance';
    final isProrata = receiptData?['payment_type'] == 'prorata';

    final rentAmount = _pd(receiptData?['rent_amount'] ?? unit['lease']?['rent_amount']);
    final servicesFee = _pd(receiptData?['services_fee'] ?? unit['lease']?['services_fee']);
    final totalAmount = rentAmount + servicesFee;
    final remaining = _calcRemaining(receiptData, unit, amount, rentAmount, servicesFee, totalAmount);
    final isPartial = !isInsurance && !isProrata && remaining > 0;

    final content = pw.DefaultTextStyle(
      style: _style(),
      child: pw.Column(
        crossAxisAlignment: pw.CrossAxisAlignment.stretch,
        children: [
          _header(receipt: receipt, isInsurance: isInsurance),
          _gap(6),
          _collectorInfo(receipt: receipt),
          _gap(6),
          _renterName(unit: unit),
          _gap(6),
          _unitInfo(unit: unit),
          _gap(6),
          _paymentDetails(
            receiptData: receiptData,
            amount: amount,
            paymentMethodAr: paymentMethodAr,
            rentAmount: rentAmount,
            servicesFee: servicesFee,
            totalAmount: totalAmount,
            remaining: remaining,
            isInsurance: isInsurance,
            isProrata: isProrata,
            isPartial: isPartial,
          ),
          pw.Spacer(),
          _footer(receipt: receipt),
        ],
      ),
    );

    if (sealBytes == null) return content;

    // StackFit.expand passes tight A5 bounds to the Column so pw.Spacer works
    // and bottom:0 on Positioned correctly maps to the page bottom.
    return pw.Stack(
      fit: pw.StackFit.expand,
      children: [
        content,
        pw.Positioned(
          bottom: 0,
          left: 0,
          child: pw.Opacity(
            opacity: 0.55,
            child: pw.Transform.rotate(
              angle: -0.25,
              child: pw.Image(
                pw.MemoryImage(sealBytes),
                width: 150,
                height: 150,
              ),
            ),
          ),
        ),
      ],
    );
  }

  // ── Sections ──────────────────────────────────────────────────────────────

  static pw.Widget _header({
    required Map<String, dynamic> receipt,
    required bool isInsurance,
  }) {
    final receiptNum = (receipt['receipt_number'] ?? '').toString().trim();
    final dateStr = _fmtDate(receipt['issued_date']?.toString() ?? '');
    return pw.Container(
      padding: const pw.EdgeInsets.only(bottom: 8),
      decoration: const pw.BoxDecoration(
        border: pw.Border(
          bottom: pw.BorderSide(width: 1.5),
        ),
      ),
      child: pw.Column(
        children: [
          pw.Text(
            isInsurance ? 'إيصال استلام تأمين' : 'إيصال استلام',
            textAlign: pw.TextAlign.center,
            style: _style(size: 16, bold: true),
          ),
          pw.SizedBox(height: 2),
          pw.Text(
            isInsurance ? 'Insurance Receipt' : 'Receipt',
            textAlign: pw.TextAlign.center,
            style: _style(size: 10),
          ),
          pw.SizedBox(height: 4),
          pw.Text(
            'رقم الإيصال: ${receiptNum.isNotEmpty ? receiptNum : '—'}',
            textAlign: pw.TextAlign.center,
            style: _style(size: 10),
          ),
          pw.SizedBox(height: 2),
          pw.Text(
            'التاريخ: ${dateStr.isNotEmpty ? dateStr : '—'}',
            textAlign: pw.TextAlign.center,
            style: _style(size: 10),
          ),
        ],
      ),
    );
  }

  static pw.Widget _collectorInfo({required Map<String, dynamic> receipt}) {
    final rd = receipt['receipt_data'] as Map<String, dynamic>?;
    final name = (receipt['collector_name_ar'] ?? receipt['collector_name'] ?? rd?['collector_name'] ?? '').toString().trim();
    return _sectionBox(
      child: pw.Text(
        'المحصل: ${name.isNotEmpty ? name : '—'}',
        style: _style(size: 10, bold: true),
      ),
    );
  }

  static pw.Widget _renterName({required Map<String, dynamic> unit}) {
    final raw = unit['renter']?['name'];
    final name = (raw is String ? raw : raw?.toString() ?? '').trim();
    return _sectionBox(
      child: pw.Column(
        crossAxisAlignment: pw.CrossAxisAlignment.stretch,
        children: [
          pw.Text('المستأجر', style: _style(size: 10, bold: true)),
          pw.SizedBox(height: 4),
          pw.Container(
            padding: const pw.EdgeInsets.symmetric(vertical: 6, horizontal: 8),
            decoration: pw.BoxDecoration(
              color: PdfColors.grey200,
              borderRadius: pw.BorderRadius.circular(4),
            ),
            child: pw.Text(
              name.isNotEmpty ? name : '—',
              textAlign: pw.TextAlign.center,
              style: _style(size: 12, bold: true),
            ),
          ),
        ],
      ),
    );
  }

  static pw.Widget _unitInfo({required Map<String, dynamic> unit}) {
    return _sectionBox(
      child: pw.Column(
        crossAxisAlignment: pw.CrossAxisAlignment.stretch,
        children: [
          pw.Text('معلومات الوحدة', style: _style(size: 10, bold: true)),
          pw.SizedBox(height: 3),
          _row('المبنى:', (unit['building_name_ar'] ?? 'غير محدد').toString()),
          pw.SizedBox(height: 2),
          _row('الوحدة:', (unit['unit_number'] ?? '').toString()),
          if (unit['renter']?['phone'] != null) ...[
            pw.SizedBox(height: 2),
            _row('الهاتف:', unit['renter']['phone'].toString()),
          ],
        ],
      ),
    );
  }

  static pw.Widget _paymentDetails({
    required Map<String, dynamic>? receiptData,
    required double amount,
    required String paymentMethodAr,
    required double rentAmount,
    required double servicesFee,
    required double totalAmount,
    required double remaining,
    required bool isInsurance,
    required bool isProrata,
    required bool isPartial,
  }) {
    final month = receiptData?['period_month'];
    final year = receiptData?['period_year'];
    final prorataDays = receiptData?['prorata_days'];
    final isPromotional = receiptData?['is_promotional'] == true;
    final notes = receiptData?['notes']?.toString() ?? '';

    return _sectionBox(
      child: pw.Column(
        crossAxisAlignment: pw.CrossAxisAlignment.stretch,
        children: [
          pw.Text(
            isInsurance ? 'تفاصيل دفع التأمين' : 'تفاصيل الدفع',
            style: _style(size: 10, bold: true),
          ),
          pw.SizedBox(height: 4),

          // Pro-rata box
          if (isProrata && prorataDays != null)
            _prorataBox(receiptData: receiptData!),

          // Period
          if (!isInsurance && !isProrata && month != null && year != null) ...[
            _row('الفترة:', '${_monthName(month)} $year'),
            pw.SizedBox(height: 2),
          ],

          // Rent / services / total
          if (!isInsurance && !isProrata) ...[
            _row('مبلغ الإيجار:', '${_fc(receiptData?['rent_amount'] ?? rentAmount)} د.ع'),
            pw.SizedBox(height: 2),
            _row('رسوم الخدمات:', '${_fc(receiptData?['services_fee'] ?? servicesFee)} د.ع'),
            pw.SizedBox(height: 2),
            pw.Container(
              padding: const pw.EdgeInsets.only(top: 3),
              decoration: const pw.BoxDecoration(
                border: pw.Border(top: pw.BorderSide(color: PdfColors.grey400)),
              ),
              child: _row(
                'المبلغ الإجمالي المستحق:',
                '${_fc(receiptData?['total_amount'] ?? totalAmount)} د.ع',
                bold: true,
              ),
            ),
          ],

          // Insurance amount
          if (isInsurance) ...[
            pw.SizedBox(height: 2),
            _row('مبلغ التأمين:', '${_fc(amount)} د.ع', bold: true),
          ],

          // Promotional
          if (isPromotional) ...[
            pw.SizedBox(height: 4),
            _promotionalBox(receiptData: receiptData!),
          ],

          pw.SizedBox(height: 6),

          // Amount collected
          pw.Container(
            padding: const pw.EdgeInsets.only(top: 4),
            decoration: const pw.BoxDecoration(
              border: pw.Border(top: pw.BorderSide(width: 1)),
            ),
            child: pw.Column(
              crossAxisAlignment: pw.CrossAxisAlignment.stretch,
              children: [
                _row(
                  isInsurance
                      ? 'المبلغ المحصل (تأمين):'
                      : isProrata
                          ? 'المبلغ المحصل (دخول مبكر):'
                          : 'المبلغ المحصل:',
                  '${_fc(amount)} د.ع',
                  bold: true,
                  valueSize: 13,
                ),
                pw.SizedBox(height: 2),
                pw.Text(
                  'فقط ${ArabicNumberConverter.numberToArabicWords(amount.toInt())} دينار عراقي لا غير'
                      '${isInsurance ? ' (تأمين)' : ''}'
                      '${isProrata ? ' (دخول مبكر)' : ''}',
                  style: _style(size: 9),
                ),
              ],
            ),
          ),

          // Remaining
          if (isPartial) ...[
            pw.SizedBox(height: 3),
            _row('المبلغ المتبقي:', '${_fc(remaining)} د.ع',
                bold: true, valueColor: PdfColors.red700),
          ],

          pw.SizedBox(height: 3),
          _row('طريقة الدفع:', paymentMethodAr),

          // Notes
          if (notes.isNotEmpty) ...[
            pw.SizedBox(height: 4),
            pw.Container(
              padding: const pw.EdgeInsets.only(top: 4),
              decoration: const pw.BoxDecoration(
                border: pw.Border(top: pw.BorderSide(color: PdfColors.grey400)),
              ),
              child: pw.Column(
                crossAxisAlignment: pw.CrossAxisAlignment.stretch,
                children: [
                  pw.Text('ملاحظات:', style: _style(size: 10, bold: true)),
                  pw.SizedBox(height: 2),
                  pw.Text(notes, style: _style(size: 9)),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  static pw.Widget _prorataBox({required Map<String, dynamic> receiptData}) {
    final days = receiptData['prorata_days'];
    final month = receiptData['period_month'];
    final year = receiptData['period_year'];
    return pw.Container(
      margin: const pw.EdgeInsets.only(bottom: 6),
      padding: const pw.EdgeInsets.all(6),
      decoration: pw.BoxDecoration(
        color: PdfColors.purple50,
        border: pw.Border.all(color: PdfColors.purple200),
        borderRadius: pw.BorderRadius.circular(4),
      ),
      child: pw.Column(
        crossAxisAlignment: pw.CrossAxisAlignment.stretch,
        children: [
          _row('نوع الدفع:', 'دخول مبكر', bold: true, valueColor: PdfColors.purple700),
          if (days != null) ...[
            pw.SizedBox(height: 2),
            _row('عدد الأيام:', '${_pi(days)} يوم', valueColor: PdfColors.purple700),
          ],
          if (month != null && year != null) ...[
            pw.SizedBox(height: 2),
            _row('الفترة:', '${_monthName(month)} ${_pi(year)}', valueColor: PdfColors.purple700),
          ],
        ],
      ),
    );
  }

  static pw.Widget _promotionalBox({required Map<String, dynamic> receiptData}) {
    final info = receiptData['promotion_info']?.toString() ?? '';
    final promoAmt = receiptData['promotional_amount'];
    final regularAmt = receiptData['regular_amount'];
    return pw.Container(
      padding: const pw.EdgeInsets.all(6),
      decoration: pw.BoxDecoration(
        color: PdfColors.purple50,
        border: pw.Border.all(color: PdfColors.purple200),
        borderRadius: pw.BorderRadius.circular(4),
      ),
      child: pw.Column(
        crossAxisAlignment: pw.CrossAxisAlignment.stretch,
        children: [
          pw.Text('دفع ترويجي', style: _style(size: 10, bold: true, color: PdfColors.purple700)),
          if (info.isNotEmpty) ...[
            pw.SizedBox(height: 2),
            pw.Text(info, style: _style(size: 9, color: PdfColors.purple700)),
          ] else ...[
            if (promoAmt != null) ...[
              pw.SizedBox(height: 2),
              _row('المبلغ الترويجي:', '${_fc(promoAmt)} د.ع', valueColor: PdfColors.purple700),
            ],
            if (regularAmt != null) ...[
              pw.SizedBox(height: 2),
              _row('المبلغ العادي:', '${_fc(regularAmt)} د.ع', valueColor: PdfColors.purple700),
            ],
          ],
        ],
      ),
    );
  }

  static pw.Widget _footer({required Map<String, dynamic> receipt}) {
    final dateStr = _fmtDate(receipt['issued_date']?.toString() ?? '');
    final receiptNum = (receipt['receipt_number'] ?? '').toString().trim();
    final label = dateStr.isNotEmpty && receiptNum.isNotEmpty
        ? '$dateStr | $receiptNum'
        : (receiptNum.isNotEmpty ? receiptNum : (dateStr.isNotEmpty ? dateStr : '—'));

    return pw.Container(
      padding: const pw.EdgeInsets.only(top: 8),
      decoration: const pw.BoxDecoration(
        border: pw.Border(top: pw.BorderSide(width: 1.5)),
      ),
      child: pw.Column(
        children: [
          pw.Text(
            'الملكية للخدمات القانونية - قسم ادارة العقود',
            textAlign: pw.TextAlign.center,
            style: _style(size: 9),
          ),
          pw.SizedBox(height: 3),
          pw.Text(label, textAlign: pw.TextAlign.center, style: _style(size: 9)),
        ],
      ),
    );
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  static pw.TextStyle _style({
    double size = 10,
    bool bold = false,
    PdfColor? color,
  }) {
    return pw.TextStyle(
      font: bold ? _boldFont : _regularFont,
      fontSize: size,
      color: color ?? PdfColors.black,
    );
  }

  static pw.Widget _sectionBox({required pw.Widget child}) {
    return pw.Container(
      margin: const pw.EdgeInsets.only(bottom: 6),
      padding: const pw.EdgeInsets.only(bottom: 6),
      decoration: const pw.BoxDecoration(
        border: pw.Border(bottom: pw.BorderSide(width: 1)),
      ),
      child: child,
    );
  }

  static pw.Widget _row(
    String label,
    String value, {
    bool bold = false,
    PdfColor? valueColor,
    double valueSize = 10,
  }) {
    return pw.Row(
      mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
      children: [
        pw.Text(label, style: _style(size: 10, bold: bold)),
        pw.Text(value,
            style: _style(
              size: valueSize,
              bold: bold,
              color: valueColor,
            )),
      ],
    );
  }

  static pw.Widget _gap(double height) => pw.SizedBox(height: height);

  static double _pd(dynamic v, [double d = 0.0]) {
    if (v == null) return d;
    if (v is num) return v.toDouble();
    return double.tryParse(v.toString()) ?? d;
  }

  static int _pi(dynamic v, [int d = 0]) {
    if (v == null) return d;
    if (v is int) return v;
    if (v is num) return v.toInt();
    return int.tryParse(v.toString()) ?? d;
  }

  static String _fc(dynamic v) {
    final n = _pd(v);
    if (n.isNaN) return '0';
    return NumberFormat('#,##0', 'en_US').format(n.toInt());
  }

  static String _fmtDate(String s) {
    s = s.trim();
    if (s.isEmpty) return '';
    try {
      final d = DateTime.parse(s);
      return '${d.day} ${DateFormatter.arabicMonths[d.month - 1]} ${d.year}';
    } catch (_) {
      return s;
    }
  }

  static String _monthName(dynamic m) {
    final i = _pi(m);
    if (i >= 1 && i <= 12) return DateFormatter.arabicMonths[i - 1];
    return '';
  }

  static double _calcRemaining(
    Map<String, dynamic>? rd,
    Map<String, dynamic> unit,
    double amount,
    double rentAmount,
    double servicesFee,
    double totalAmount,
  ) {
    if (rd?['remaining_balance'] != null) {
      final r = _pd(rd!['remaining_balance']);
      return r > 0 ? r : 0;
    }
    if (rd?['cumulative_paid_amount'] != null) {
      final rent = _pd(rd?['rent_amount'] ?? unit['lease']?['rent_amount']);
      final svc = _pd(rd?['services_fee'] ?? unit['lease']?['services_fee']);
      final total = rent + svc;
      final paid = _pd(rd!['cumulative_paid_amount']);
      return (total - paid) > 0 ? (total - paid) : 0;
    }
    return (totalAmount - amount) > 0 ? (totalAmount - amount) : 0;
  }

  // ── Widget capture (tenant / owner receipt cards) ───────────────────────

  static RenderRepaintBoundary? _findRepaintBoundary(GlobalKey printKey) {
    final context = printKey.currentContext;
    if (context == null) return null;
    final renderObject = context.findRenderObject();
    if (renderObject == null) return null;
    if (renderObject is RenderRepaintBoundary) return renderObject;
    RenderObject? current = renderObject;
    while (current != null) {
      if (current is RenderRepaintBoundary) return current;
      current = current.parent;
    }
    return null;
  }

  static Future<void> printReceipt(GlobalKey printKey) async {
    try {
      final boundary = _findRepaintBoundary(printKey);
      if (boundary == null) {
        throw Exception('Could not find receipt widget to print');
      }
      final image = await boundary.toImage(pixelRatio: 3.0);
      final byteData = await image.toByteData(format: ui.ImageByteFormat.png);
      if (byteData == null) {
        throw Exception('Could not convert receipt to image');
      }
      final pngBytes = byteData.buffer.asUint8List();
      final pdfImage = pw.MemoryImage(pngBytes);
      final pdf = pw.Document();
      pdf.addPage(
        pw.Page(
          pageFormat:
              PdfPageFormat(80 * PdfPageFormat.mm, double.infinity, marginAll: 8),
          build: (pw.Context context) {
            return pw.Center(child: pw.Image(pdfImage, fit: pw.BoxFit.contain));
          },
        ),
      );
      await Printing.layoutPdf(
        onLayout: (PdfPageFormat format) async => pdf.save(),
      );
    } catch (e) {
      throw Exception('Failed to print receipt: $e');
    }
  }

  static Future<void> shareReceiptAsPDF(GlobalKey printKey) async {
    try {
      final boundary = _findRepaintBoundary(printKey);
      if (boundary == null) {
        throw Exception('Could not find receipt widget to share');
      }
      final image = await boundary.toImage(pixelRatio: 3.0);
      final byteData = await image.toByteData(format: ui.ImageByteFormat.png);
      if (byteData == null) {
        throw Exception('Could not convert receipt to image');
      }
      final pngBytes = byteData.buffer.asUint8List();
      final tempDir = await getTemporaryDirectory();
      final file = File(
        '${tempDir.path}/receipt_${DateTime.now().millisecondsSinceEpoch}.png',
      );
      await file.writeAsBytes(pngBytes);
      await Share.shareXFiles(
        [XFile(file.path)],
        text: 'إيصال الدفع',
        subject: 'إيصال الدفع',
      );
    } catch (e) {
      throw Exception('Failed to share receipt: $e');
    }
  }

  static Future<String> saveReceiptAsPDF(
    GlobalKey printKey, {
    String? receiptId,
    String? fileName,
  }) async {
    try {
      final boundary = _findRepaintBoundary(printKey);
      if (boundary == null) {
        throw Exception('Could not find receipt widget to save');
      }
      final image = await boundary.toImage(pixelRatio: 3.0);
      final byteData = await image.toByteData(format: ui.ImageByteFormat.png);
      if (byteData == null) {
        throw Exception('Could not convert receipt to image');
      }
      final pngBytes = byteData.buffer.asUint8List();
      final pdfImage = pw.MemoryImage(pngBytes);
      final pdf = pw.Document();
      pdf.addPage(
        pw.Page(
          pageFormat:
              PdfPageFormat(80 * PdfPageFormat.mm, double.infinity, marginAll: 8),
          build: (pw.Context context) {
            return pw.Center(child: pw.Image(pdfImage, fit: pw.BoxFit.contain));
          },
        ),
      );
      final directory = await getApplicationDocumentsDirectory();
      final timestamp = DateTime.now().millisecondsSinceEpoch;
      final base = fileName ??
          (receiptId != null ? 'receipt_${receiptId}_$timestamp' : 'receipt_$timestamp');
      final file = File('${directory.path}/$base.pdf');
      await file.writeAsBytes(await pdf.save());
      return file.path;
    } catch (e) {
      throw Exception('Failed to save receipt as PDF: $e');
    }
  }
}
