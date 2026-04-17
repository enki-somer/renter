import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/network/endpoints.dart';
import 'package:almalakya_mobile/core/config/app_config.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/features/tenant/data/models/tenant_dashboard.dart';
import 'package:almalakya_mobile/features/tenant/data/models/tenant_payment_history.dart';
import 'package:almalakya_mobile/features/tenant/data/models/complaint.dart';
import 'package:almalakya_mobile/features/tenant/data/models/building_rule.dart';
import 'package:almalakya_mobile/features/tenant/data/models/notification.dart';
import 'dart:io';
import 'package:dio/dio.dart';

class TenantRemoteDataSource {
  final ApiClient _apiClient = ApiClient();

  // Get dashboard
  Future<TenantDashboard> getDashboard() async {
    try {
      final response = await _apiClient.get(ApiEndpoints.tenantDashboard);
      final data = response.data;

      if (data is Map && data[AppConfig.dataKey] != null) {
        return TenantDashboard.fromJson(
            data[AppConfig.dataKey] as Map<String, dynamic>);
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get payment history
  Future<List<TenantPaymentHistory>> getPaymentHistory() async {
    try {
      final response = await _apiClient.get(ApiEndpoints.tenantPayments);
      final data = response.data;

      if (data is Map && data[AppConfig.dataKey] != null) {
        final List<dynamic> items = data[AppConfig.dataKey] as List<dynamic>;
        return items
            .map((json) =>
                TenantPaymentHistory.fromJson(json as Map<String, dynamic>))
            .toList();
      }
      return [];
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get complaints
  Future<List<Complaint>> getComplaints() async {
    try {
      final response = await _apiClient.get(ApiEndpoints.tenantComplaints);
      final data = response.data;

      if (data is Map && data[AppConfig.dataKey] != null) {
        final List<dynamic> items = data[AppConfig.dataKey] as List<dynamic>;
        return items
            .map((json) => Complaint.fromJson(json as Map<String, dynamic>))
            .toList();
      }
      return [];
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Create complaint
  Future<Complaint> createComplaint({
    required String complaintType,
    required String description,
    String? descriptionAr,
    required String complaintDate,
    required List<File> imageFiles,
  }) async {
    try {
      final formData = FormData.fromMap({
        'complaint_type': complaintType,
        'description': description,
        if (descriptionAr != null) 'description_ar': descriptionAr,
        'complaint_date': complaintDate,
      });

      for (final file in imageFiles) {
        formData.files.add(
          MapEntry(
            'images',
            await MultipartFile.fromFile(file.path),
          ),
        );
      }

      final response = await _apiClient.post(
        ApiEndpoints.tenantComplaints,
        data: formData,
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        return Complaint.fromJson(
            data[AppConfig.dataKey] as Map<String, dynamic>);
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Approve complaint (tenant confirms resolved)
  Future<Complaint> approveComplaint(String id) async {
    try {
      final response = await _apiClient.put(
        ApiEndpoints.tenantComplaintApprove(id),
        data: {},
      );
      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        return Complaint.fromJson(
            data[AppConfig.dataKey] as Map<String, dynamic>);
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  // Reopen complaint (tenant rejects resolution)
  Future<Complaint> reopenComplaint(
    String id, {
    String? notes,
    String? notesAr,
    List<File>? imageFiles,
  }) async {
    try {
      final hasBody = (notes != null && notes.isNotEmpty) ||
          (notesAr != null && notesAr.isNotEmpty) ||
          (imageFiles != null && imageFiles.isNotEmpty);

      dynamic data;
      if (hasBody) {
        final formData = FormData.fromMap({
          if (notes != null && notes.isNotEmpty) 'notes': notes,
          if (notesAr != null && notesAr.isNotEmpty) 'notes_ar': notesAr,
        });
        if (imageFiles != null) {
          for (final file in imageFiles) {
            formData.files.add(
              MapEntry(
                'images',
                await MultipartFile.fromFile(file.path),
              ),
            );
          }
        }
        data = formData;
      } else {
        data = {};
      }

      final response = await _apiClient.put(
        ApiEndpoints.tenantComplaintReopen(id),
        data: data,
      );
      final resData = response.data;
      if (resData is Map && resData[AppConfig.dataKey] != null) {
        return Complaint.fromJson(
            resData[AppConfig.dataKey] as Map<String, dynamic>);
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  // Get profile (returns dashboard which contains profile)
  Future<TenantDashboard> getProfile() async {
    return getDashboard();
  }

  // Update profile
  Future<Map<String, dynamic>> updateProfile({
    String? name,
    String? phone,
    String? email,
    String? addressAr,
    File? profilePicture,
  }) async {
    try {
      final formData = FormData.fromMap({
        if (name != null) 'name': name,
        if (phone != null) 'phone': phone,
        if (email != null) 'email': email,
        if (addressAr != null) 'address_ar': addressAr,
      });

      if (profilePicture != null) {
        formData.files.add(
          MapEntry(
            'profile_picture',
            await MultipartFile.fromFile(profilePicture.path),
          ),
        );
      }

      final response = await _apiClient.put(
        ApiEndpoints.tenantProfile,
        data: formData,
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        return data[AppConfig.dataKey] as Map<String, dynamic>;
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Change password
  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    try {
      await _apiClient.put(
        ApiEndpoints.tenantPassword,
        data: {
          'current_password': currentPassword,
          'new_password': newPassword,
        },
      );
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get building rules
  Future<List<BuildingRule>> getBuildingRules() async {
    try {
      final response = await _apiClient.get(ApiEndpoints.tenantBuildingRules);
      final data = response.data;

      if (data is Map && data[AppConfig.dataKey] != null) {
        final List<dynamic> items = data[AppConfig.dataKey] as List<dynamic>;
        return items
            .map((json) => BuildingRule.fromJson(json as Map<String, dynamic>))
            .toList();
      }
      return [];
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get notifications
  Future<List<Notification>> getNotifications(
      {bool unreadOnly = false, int limit = 50, int offset = 0}) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.notifications,
        queryParameters: {
          'unread_only': unreadOnly,
          'limit': limit,
          'offset': offset,
        },
      );
      final data = response.data;

      // Handle different response structures
      if (data is Map) {
        // Check if data has 'data' key (standard API response)
        if (data[AppConfig.dataKey] != null) {
          final notificationsData = data[AppConfig.dataKey];

          // If notificationsData is a Map with 'notifications' key
          if (notificationsData is Map &&
              notificationsData['notifications'] != null) {
            final List<dynamic> items =
                notificationsData['notifications'] as List<dynamic>;
            return items
                .map((json) =>
                    Notification.fromJson(json as Map<String, dynamic>))
                .toList();
          }

          // If notificationsData is directly a List
          if (notificationsData is List) {
            return notificationsData
                .map((json) =>
                    Notification.fromJson(json as Map<String, dynamic>))
                .toList();
          }
        }

        // Check if data has 'notifications' key directly
        if (data['notifications'] != null && data['notifications'] is List) {
          final List<dynamic> items = data['notifications'] as List<dynamic>;
          return items
              .map(
                  (json) => Notification.fromJson(json as Map<String, dynamic>))
              .toList();
        }
      }

      // If data is directly a List
      if (data is List) {
        return data
            .map((json) => Notification.fromJson(json as Map<String, dynamic>))
            .toList();
      }

      return [];
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get unread notification count
  Future<int> getUnreadNotificationCount() async {
    try {
      final response =
          await _apiClient.get(ApiEndpoints.notificationsUnreadCount);
      final data = response.data;

      if (data is Map && data[AppConfig.dataKey] != null) {
        final countData = data[AppConfig.dataKey] as Map<String, dynamic>;
        return countData['count'] as int? ?? 0;
      }
      return 0;
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Mark notification as read
  Future<void> markNotificationAsRead(String notificationId) async {
    try {
      await _apiClient
          .put(ApiEndpoints.markNotificationRead(notificationId), data: {});
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Mark all notifications as read
  Future<void> markAllNotificationsAsRead() async {
    try {
      await _apiClient.put(ApiEndpoints.markAllNotificationsRead, data: {});
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get payment receipt
  Future<Map<String, dynamic>> getPaymentReceipt(String paymentId,
      {String? receiptId}) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.tenantPaymentReceipt(paymentId, receiptId: receiptId),
      );
      final data = response.data;

      if (data is Map && data[AppConfig.dataKey] != null) {
        return data[AppConfig.dataKey] as Map<String, dynamic>;
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }
}
