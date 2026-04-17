import 'package:almalakya_mobile/features/tenant/data/datasources/tenant_remote_datasource.dart';
import 'package:almalakya_mobile/features/tenant/data/models/tenant_dashboard.dart';
import 'package:almalakya_mobile/features/tenant/data/models/tenant_payment_history.dart';
import 'package:almalakya_mobile/features/tenant/data/models/complaint.dart';
import 'package:almalakya_mobile/features/tenant/data/models/building_rule.dart';
import 'package:almalakya_mobile/features/tenant/data/models/notification.dart';
import 'dart:io';

class TenantRepository {
  final TenantRemoteDataSource _dataSource = TenantRemoteDataSource();

  Future<TenantDashboard> getDashboard() => _dataSource.getDashboard();

  Future<List<TenantPaymentHistory>> getPaymentHistory() =>
      _dataSource.getPaymentHistory();

  Future<List<Complaint>> getComplaints() => _dataSource.getComplaints();

  Future<Complaint> createComplaint({
    required String complaintType,
    required String description,
    String? descriptionAr,
    required String complaintDate,
    required List<File> imageFiles,
  }) =>
      _dataSource.createComplaint(
        complaintType: complaintType,
        description: description,
        descriptionAr: descriptionAr,
        complaintDate: complaintDate,
        imageFiles: imageFiles,
      );

  Future<Complaint> approveComplaint(String id) =>
      _dataSource.approveComplaint(id);

  Future<Complaint> reopenComplaint(
    String id, {
    String? notes,
    String? notesAr,
    List<File>? imageFiles,
  }) =>
      _dataSource.reopenComplaint(
        id,
        notes: notes,
        notesAr: notesAr,
        imageFiles: imageFiles,
      );

  Future<TenantDashboard> getProfile() => _dataSource.getProfile();

  Future<Map<String, dynamic>> updateProfile({
    String? name,
    String? phone,
    String? email,
    String? addressAr,
    File? profilePicture,
  }) =>
      _dataSource.updateProfile(
        name: name,
        phone: phone,
        email: email,
        addressAr: addressAr,
        profilePicture: profilePicture,
      );

  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) =>
      _dataSource.changePassword(
        currentPassword: currentPassword,
        newPassword: newPassword,
      );

  Future<List<BuildingRule>> getBuildingRules() =>
      _dataSource.getBuildingRules();

  Future<List<Notification>> getNotifications(
          {bool unreadOnly = false, int limit = 50, int offset = 0}) =>
      _dataSource.getNotifications(
          unreadOnly: unreadOnly, limit: limit, offset: offset);

  Future<int> getUnreadNotificationCount() =>
      _dataSource.getUnreadNotificationCount();

  Future<void> markNotificationAsRead(String notificationId) =>
      _dataSource.markNotificationAsRead(notificationId);

  Future<void> markAllNotificationsAsRead() =>
      _dataSource.markAllNotificationsAsRead();

  Future<Map<String, dynamic>> getPaymentReceipt(String paymentId,
          {String? receiptId}) =>
      _dataSource.getPaymentReceipt(paymentId, receiptId: receiptId);
}
