import 'package:almalakya_mobile/core/utils/json_parser.dart';

class OwnerFinancialSummary {
  final double totalCollectionsShare;
  final double totalExpensesShare;
  final double netAmount;
  final double totalAreaOwned;
  final double settlementsThisPeriod;
  final double? _insuranceCollectionsShare;
  final double? _cancellationRefundsShare;
  final double? _cancellationRefundsRentServicesShare;
  final double? _cancellationRefundsInsuranceShare;

  OwnerFinancialSummary({
    required this.totalCollectionsShare,
    required this.totalExpensesShare,
    required this.netAmount,
    required this.totalAreaOwned,
    this.settlementsThisPeriod = 0,
    double? insuranceCollectionsShare,
    double? cancellationRefundsShare,
    double? cancellationRefundsRentServicesShare,
    double? cancellationRefundsInsuranceShare,
  })  : _insuranceCollectionsShare = insuranceCollectionsShare,
        _cancellationRefundsShare = cancellationRefundsShare,
        _cancellationRefundsRentServicesShare = cancellationRefundsRentServicesShare,
        _cancellationRefundsInsuranceShare = cancellationRefundsInsuranceShare;

  /// Net insurance deposited this period after lease-cancellation insurance refunds (`unit_insurances` − refunds).
  double get insuranceCollectionsShare =>
      JsonParser.parseDoubleRequired(_insuranceCollectionsShare, defaultValue: 0);

  /// Total owner share of refunds (rent+services + insurance); see split getters.
  double get cancellationRefundsShare =>
      JsonParser.parseDoubleRequired(_cancellationRefundsShare, defaultValue: 0);

  /// Rent+service refunds — already reflected in [totalCollectionsShare] for the period.
  double get cancellationRefundsRentServicesShare =>
      JsonParser.parseDoubleRequired(_cancellationRefundsRentServicesShare, defaultValue: 0);

  /// Insurance refunds — already reflected in [insuranceCollectionsShare] for the period.
  double get cancellationRefundsInsuranceShare =>
      JsonParser.parseDoubleRequired(_cancellationRefundsInsuranceShare, defaultValue: 0);

  factory OwnerFinancialSummary.fromJson(Map<String, dynamic> json) {
    final m = Map<String, dynamic>.from(json);
    double r(String snake, String camel) =>
        JsonParser.parseDoubleRequired(m[snake] ?? m[camel], defaultValue: 0);
    final insuranceRaw = m['insurance_collections_share'] ?? m['insuranceCollectionsShare'];
    final insurance = JsonParser.parseDoubleRequired(insuranceRaw, defaultValue: 0);
    final cancelRefRaw =
        m['cancellation_refunds_share'] ?? m['cancellationRefundsShare'];
    final cancelRef = JsonParser.parseDoubleRequired(cancelRefRaw, defaultValue: 0);
    final cancelRsRaw = m['cancellation_refunds_rent_services_share'] ??
        m['cancellationRefundsRentServicesShare'];
    final cancelInsRaw = m['cancellation_refunds_insurance_share'] ??
        m['cancellationRefundsInsuranceShare'];
    return OwnerFinancialSummary(
      totalCollectionsShare: r('total_collections_share', 'totalCollectionsShare'),
      totalExpensesShare: r('total_expenses_share', 'totalExpensesShare'),
      netAmount: r('net_amount', 'netAmount'),
      totalAreaOwned: r('total_area_owned', 'totalAreaOwned'),
      settlementsThisPeriod: r('settlements_this_period', 'settlementsThisPeriod'),
      insuranceCollectionsShare: insurance,
      cancellationRefundsShare: cancelRef,
      cancellationRefundsRentServicesShare:
          JsonParser.parseDoubleRequired(cancelRsRaw, defaultValue: 0),
      cancellationRefundsInsuranceShare:
          JsonParser.parseDoubleRequired(cancelInsRaw, defaultValue: 0),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'total_collections_share': totalCollectionsShare,
      'total_expenses_share': totalExpensesShare,
      'net_amount': netAmount,
      'total_area_owned': totalAreaOwned,
      'settlements_this_period': settlementsThisPeriod,
      'insurance_collections_share': insuranceCollectionsShare,
      'cancellation_refunds_share': cancellationRefundsShare,
      'cancellation_refunds_rent_services_share': cancellationRefundsRentServicesShare,
      'cancellation_refunds_insurance_share': cancellationRefundsInsuranceShare,
    };
  }
}
