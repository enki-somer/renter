import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/features/tenant/data/repositories/tenant_repository.dart';
import 'package:almalakya_mobile/features/tenant/data/models/tenant_dashboard.dart';
import 'package:almalakya_mobile/features/tenant/data/models/tenant_payment_history.dart';
import 'package:almalakya_mobile/features/tenant/data/models/complaint.dart';
import 'package:almalakya_mobile/features/tenant/data/models/building_rule.dart';
import 'package:almalakya_mobile/features/tenant/data/models/notification.dart';
import 'dart:io';

// Repository provider
final tenantRepositoryProvider = Provider<TenantRepository>((ref) {
  return TenantRepository();
});

// Dashboard provider
final dashboardProvider = FutureProvider<TenantDashboard>((ref) async {
  final repository = ref.read(tenantRepositoryProvider);
  return repository.getDashboard();
});

// Payment history provider
final paymentHistoryProvider =
    FutureProvider<List<TenantPaymentHistory>>((ref) async {
  final repository = ref.read(tenantRepositoryProvider);
  return repository.getPaymentHistory();
});

// Complaints provider
final complaintsProvider = FutureProvider<List<Complaint>>((ref) async {
  final repository = ref.read(tenantRepositoryProvider);
  return repository.getComplaints();
});

// Building rules provider
final buildingRulesProvider = FutureProvider<List<BuildingRule>>((ref) async {
  final repository = ref.read(tenantRepositoryProvider);
  return repository.getBuildingRules();
});

// Approve complaint provider
final approveComplaintProvider =
    FutureProvider.family<Complaint, String>((ref, id) async {
  final repository = ref.read(tenantRepositoryProvider);
  return repository.approveComplaint(id);
});

// Reopen complaint provider
final reopenComplaintProvider =
    FutureProvider.family<Complaint, ReopenComplaintParams>((ref, params) async {
  final repository = ref.read(tenantRepositoryProvider);
  return repository.reopenComplaint(
    params.complaintId,
    notes: params.notes,
    notesAr: params.notesAr,
    imageFiles: params.imageFiles,
  );
});

class ReopenComplaintParams {
  final String complaintId;
  final String? notes;
  final String? notesAr;
  final List<File>? imageFiles;

  ReopenComplaintParams({
    required this.complaintId,
    this.notes,
    this.notesAr,
    this.imageFiles,
  });
}

// Create complaint provider
final createComplaintProvider =
    FutureProvider.family<Complaint, CreateComplaintParams>(
        (ref, params) async {
  final repository = ref.read(tenantRepositoryProvider);
  return repository.createComplaint(
    complaintType: params.complaintType,
    description: params.description,
    descriptionAr: params.descriptionAr,
    complaintDate: params.complaintDate,
    imageFiles: params.imageFiles,
  );
});

class CreateComplaintParams {
  final String complaintType;
  final String description;
  final String? descriptionAr;
  final String complaintDate;
  final List<File> imageFiles;

  CreateComplaintParams({
    required this.complaintType,
    required this.description,
    this.descriptionAr,
    required this.complaintDate,
    required this.imageFiles,
  });
}

// Update profile provider
final updateProfileProvider =
    FutureProvider.family<Map<String, dynamic>, UpdateProfileParams>(
        (ref, params) async {
  final repository = ref.read(tenantRepositoryProvider);
  return repository.updateProfile(
    name: params.name,
    phone: params.phone,
    email: params.email,
    addressAr: params.addressAr,
    profilePicture: params.profilePicture,
  );
});

class UpdateProfileParams {
  final String? name;
  final String? phone;
  final String? email;
  final String? addressAr;
  final File? profilePicture;

  UpdateProfileParams({
    this.name,
    this.phone,
    this.email,
    this.addressAr,
    this.profilePicture,
  });
}

// Change password provider
final changePasswordProvider =
    FutureProvider.family<void, ChangePasswordParams>((ref, params) async {
  final repository = ref.read(tenantRepositoryProvider);
  return repository.changePassword(
    currentPassword: params.currentPassword,
    newPassword: params.newPassword,
  );
});

class ChangePasswordParams {
  final String currentPassword;
  final String newPassword;

  ChangePasswordParams({
    required this.currentPassword,
    required this.newPassword,
  });
}

// Notifications provider
final notificationsProvider =
    FutureProvider.family<List<Notification>, NotificationsParams>(
        (ref, params) async {
  final repository = ref.read(tenantRepositoryProvider);
  return repository.getNotifications(
    unreadOnly: params.unreadOnly,
    limit: params.limit,
    offset: params.offset,
  );
});

class NotificationsParams {
  final bool unreadOnly;
  final int limit;
  final int offset;

  NotificationsParams({
    this.unreadOnly = false,
    this.limit = 50,
    this.offset = 0,
  });

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is NotificationsParams &&
          runtimeType == other.runtimeType &&
          unreadOnly == other.unreadOnly &&
          limit == other.limit &&
          offset == other.offset;

  @override
  int get hashCode => unreadOnly.hashCode ^ limit.hashCode ^ offset.hashCode;
}

// Unread notification count provider
final unreadNotificationCountProvider = FutureProvider<int>((ref) async {
  final repository = ref.read(tenantRepositoryProvider);
  return repository.getUnreadNotificationCount();
});

// Mark notification as read provider
final markNotificationReadProvider =
    FutureProvider.family<void, String>((ref, notificationId) async {
  final repository = ref.read(tenantRepositoryProvider);
  await repository.markNotificationAsRead(notificationId);
  ref.invalidate(notificationsProvider);
  ref.invalidate(unreadNotificationCountProvider);
});

// Mark all notifications as read provider
final markAllNotificationsReadProvider = FutureProvider<void>((ref) async {
  final repository = ref.read(tenantRepositoryProvider);
  await repository.markAllNotificationsAsRead();
  ref.invalidate(notificationsProvider);
  ref.invalidate(unreadNotificationCountProvider);
});

// Payment receipt provider
final paymentReceiptProvider =
    FutureProvider.family<Map<String, dynamic>, PaymentReceiptParams>(
        (ref, params) async {
  final repository = ref.read(tenantRepositoryProvider);
  return repository.getPaymentReceipt(params.paymentId,
      receiptId: params.receiptId);
});

class PaymentReceiptParams {
  final String paymentId;
  final String? receiptId;

  PaymentReceiptParams({
    required this.paymentId,
    this.receiptId,
  });

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is PaymentReceiptParams &&
          runtimeType == other.runtimeType &&
          paymentId == other.paymentId &&
          receiptId == other.receiptId;

  @override
  int get hashCode => paymentId.hashCode ^ receiptId.hashCode;
}
