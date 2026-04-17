class ApiEndpoints {
  // Auth endpoints
  static const String login = '/auth/login';
  static const String logout = '/auth/logout';
  static const String me = '/auth/me';

  // Tenant endpoints
  static const String tenantDashboard = '/tenant/dashboard';
  static const String tenantPayments = '/tenant/payments';
  static String tenantPaymentReceipt(String paymentId, {String? receiptId}) {
    if (receiptId != null) {
      return '/tenant/payments/$paymentId/receipt?receipt_id=$receiptId';
    }
    return '/tenant/payments/$paymentId/receipt';
  }

  static String tenantPaymentReceiptHTML(String paymentId,
      {String? receiptId}) {
    // Use unified receipt HTML endpoint if receiptId is available
    if (receiptId != null) {
      return '/receipts/$receiptId/html';
    }
    // Fallback to payment-based endpoint
    return '/tenant/payments/$paymentId/receipt/html';
  }

  static const String tenantComplaints = '/tenant/complaints';
  static String tenantComplaintApprove(String id) =>
      '/tenant/complaints/$id/approve';
  static String tenantComplaintReopen(String id) =>
      '/tenant/complaints/$id/reopen';
  static const String tenantProfile = '/tenant/profile';
  static const String tenantPassword = '/tenant/password';
  static const String tenantBuildingRules = '/tenant/building-rules';

  // Bills endpoints
  static const String tenantBills = '/tenants/me/bills';

  static String acknowledgeBill(String billId) =>
      '/tenants/me/bills/$billId/acknowledge';

  // Notification endpoints
  static const String notifications = '/notifications';
  static const String notificationsUnreadCount = '/notifications/unread-count';

  static String markNotificationRead(String notificationId) =>
      '/notifications/$notificationId/read';
  static const String markAllNotificationsRead = '/notifications/read-all';

  // FCM endpoints
  static const String fcmRegister = '/fcm/register';
  static const String fcmUnregister = '/fcm/unregister';

  // Contract endpoints
  static String contractHTML(String leaseId, {String? version}) {
    final versionParam = version != null ? '?version=$version' : '';
    return '/contracts/$leaseId/html$versionParam';
  }

  static String contractPDFPreview(String leaseId) =>
      '/contracts/$leaseId/pdf/preview';

  static String contractPDFDownload(String leaseId) =>
      '/contracts/$leaseId/pdf';

  // Owner endpoints
  static String ownerDashboard({int? month, int? year, String? buildingId}) {
    final params = <String>[];
    if (month != null) params.add('month=$month');
    if (year != null) params.add('year=$year');
    if (buildingId != null) params.add('buildingId=$buildingId');
    final queryString = params.isNotEmpty ? '?${params.join('&')}' : '';
    return '/owners/me/dashboard$queryString';
  }

  static String ownerBuildingDetails(String buildingId) =>
      '/owners/me/buildings/$buildingId/details';

  static String ownerAuditTrail({int? month, int? year, String? buildingId}) {
    final params = <String>[];
    if (month != null) params.add('month=$month');
    if (year != null) params.add('year=$year');
    if (buildingId != null) params.add('buildingId=$buildingId');
    final queryString = params.isNotEmpty ? '?${params.join('&')}' : '';
    return '/owners/me/audit-trail$queryString';
  }

  static String ownerFinancialSummary(
      {int? month, int? year, String? buildingId}) {
    final params = <String>[];
    if (month != null) params.add('month=$month');
    if (year != null) params.add('year=$year');
    if (buildingId != null) params.add('buildingId=$buildingId');
    final queryString = params.isNotEmpty ? '?${params.join('&')}' : '';
    return '/owners/me/financial-summary$queryString';
  }

  static String ownerReceipts({int? month, int? year, String? buildingId}) {
    final params = <String>[];
    if (month != null) params.add('month=$month');
    if (year != null) params.add('year=$year');
    if (buildingId != null) params.add('buildingId=$buildingId');
    final queryString = params.isNotEmpty ? '?${params.join('&')}' : '';
    return '/owners/me/receipts$queryString';
  }

  static String ownerExpenseReceipts(
      {int? month, int? year, String? buildingId}) {
    final params = <String>[];
    if (month != null) params.add('month=$month');
    if (year != null) params.add('year=$year');
    if (buildingId != null) params.add('buildingId=$buildingId');
    final queryString = params.isNotEmpty ? '?${params.join('&')}' : '';
    return '/owners/me/expense-receipts$queryString';
  }

  static String ownerLeaseCancellationRefunds({String? buildingId}) {
    final queryString =
        buildingId != null ? '?buildingId=$buildingId' : '';
    return '/owners/me/lease-cancellation-refunds$queryString';
  }

  static String ownerRenters({String? buildingId}) {
    final queryString = buildingId != null ? '?buildingId=$buildingId' : '';
    return '/owners/me/renters$queryString';
  }

  static String ownerComplaints({String? buildingId}) {
    final queryString = buildingId != null ? '?buildingId=$buildingId' : '';
    return '/owners/me/complaints$queryString';
  }

  static String ownerInsuranceDepositsForOwner(String ownerId) =>
      '/insurances/owner/$ownerId/deposits';

  static String ownerProfile() => '/owners/me/profile';

  static String ownerPassword() => '/owners/me/password';

  // Collector endpoints
  static const String collectorBuildings = '/collectors/me/buildings';
  static const String collectorDashboard = '/collectors/me/dashboard';
  static const String collectorUnits = '/collectors/me/units';
  static const String collectorCollections = '/collectors/me/collections';
  static String collectorReceiptsByLease(String leaseId) =>
      '/collectors/me/receipts/$leaseId';
  static const String collectorProfile = '/collectors/me/profile';
  static const String collectorPassword = '/collectors/me/password';
  static const String collectorExpenses = '/collectors/me/expenses';
  static const String collectorBills = '/collectors/me/bills';
  static String collectorBillsRecipients({String? buildingId}) {
    if (buildingId != null && buildingId.isNotEmpty) {
      return '/collectors/me/bills/recipients?building_id=$buildingId';
    }
    return '/collectors/me/bills/recipients';
  }

  static String collectorBill(String billId) => '/collectors/me/bills/$billId';
  static const String advances = '/advances';
  static const String collectorAdvances = '/advances/me';
  static const String collectorOwners = '/collectors/me/owners';

  static const String adminComplaints = '/admin/complaints';
  static String adminComplaintUpdateStatus(String id) =>
      '/admin/complaints/$id/update-status';
  static String adminComplaintResolve(String id) =>
      '/admin/complaints/$id/resolve';
}
