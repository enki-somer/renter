import 'package:almalakya_mobile/features/collector/data/datasources/collector_advance_datasource.dart';
import 'package:almalakya_mobile/features/collector/data/datasources/collector_bills_datasource.dart';
import 'package:almalakya_mobile/features/collector/data/datasources/collector_expense_datasource.dart';
import 'package:almalakya_mobile/features/collector/data/datasources/collector_remote_datasource.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_advance.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_dashboard.dart';
import 'package:almalakya_mobile/features/collector/data/models/expense_receipt.dart';
import 'package:almalakya_mobile/features/collector/data/models/record_collection_request.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_complaint.dart';
import 'package:almalakya_mobile/features/common/data/models/payment_receipt.dart';
import 'package:almalakya_mobile/features/common/data/models/building.dart';

export 'package:almalakya_mobile/features/collector/data/datasources/collector_remote_datasource.dart'
    show RecordCollectionResult;

class CollectorRepository {
  final CollectorRemoteDataSource _remote = CollectorRemoteDataSource();
  final CollectorExpenseDataSource _expense = CollectorExpenseDataSource();
  final CollectorBillsDataSource _bills = CollectorBillsDataSource();
  final CollectorAdvanceDataSource _advance = CollectorAdvanceDataSource();

  Future<List<Building>> getMyBuildings() => _remote.getMyBuildings();

  Future<CollectorDashboardResponse> getDashboard({
    required int month,
    required int year,
    String? buildingId,
  }) =>
      _remote.getDashboard(
          month: month, year: year, buildingId: buildingId);

  Future<List<UnitWithRenter>> getMyUnits({
    int? month,
    int? year,
    String? buildingId,
  }) =>
      _remote.getMyUnits(
          month: month, year: year, buildingId: buildingId);

  Future<RecordCollectionResult> recordCollection(
          RecordCollectionRequest request) =>
      _remote.recordCollection(request);

  Future<List<PaymentReceipt>> getReceiptsByLease(String leaseId) =>
      _remote.getReceiptsByLease(leaseId);

  Future<List<CollectorComplaint>> getComplaints({String? status}) =>
      _remote.getComplaints(status: status);

  Future<void> updateComplaintStatus(String id, String status) =>
      _remote.updateComplaintStatus(id, status);

  Future<void> resolveComplaint(String id, {String? responseAr}) =>
      _remote.resolveComplaint(id, responseAr: responseAr);

  Future<Map<String, dynamic>> updateProfile({String? name, String? phone}) =>
      _remote.updateProfile(name: name, phone: phone);

  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) =>
      _remote.changePassword(
        currentPassword: currentPassword,
        newPassword: newPassword,
      );

  Future<List<ExpenseReceipt>> getMyExpenses({String? buildingId}) =>
      _expense.getMyExpenses(buildingId: buildingId);

  Future<ExpenseReceipt> uploadExpense({
    required double amount,
    String? filePath,
    String? buildingId,
    String? description,
    String? descriptionAr,
  }) =>
      _expense.uploadExpense(
        amount: amount,
        filePath: filePath,
        buildingId: buildingId,
        description: description,
        descriptionAr: descriptionAr,
      );

  Future<List<Map<String, dynamic>>> getCollectorBills() =>
      _bills.getCollectorBills();

  Future<List<Map<String, dynamic>>> getAvailableRecipients({String? buildingId}) =>
      _bills.getAvailableRecipients(buildingId: buildingId);

  Future<Map<String, dynamic>> uploadBill({
    required double amount,
    required List<String> recipientIds,
    String billType = 'combined',
    String? note,
    String? noteAr,
    String? filePath,
  }) =>
      _bills.uploadBill(
        amount: amount,
        recipientIds: recipientIds,
        billType: billType,
        note: note,
        noteAr: noteAr,
        filePath: filePath,
      );

  Future<Map<String, dynamic>> updateBill(
    String billId, {
    String? note,
    String? noteAr,
    double? amount,
    String? billType,
  }) =>
      _bills.updateBill(billId,
          note: note, noteAr: noteAr, amount: amount, billType: billType);

  Future<Map<String, dynamic>> updateBillWithImage(
    String billId, {
    required String filePath,
    String? note,
    String? noteAr,
    double? amount,
    String? billType,
    List<String>? recipientIds,
  }) =>
      _bills.updateBillWithImage(billId,
          filePath: filePath,
          note: note,
          noteAr: noteAr,
          amount: amount,
          billType: billType,
          recipientIds: recipientIds);

  Future<void> deleteBill(String billId) => _bills.deleteBill(billId);

  Future<List<CollectorAdvance>> getMyAdvances() =>
      _advance.getMyCreatedAdvances();

  Future<CollectorAdvance> createAdvance({
    required String ownerId,
    required double amount,
    String? buildingId,
    String? notes,
    String? notesAr,
    String? receiptFilePath,
  }) =>
      _advance.createAdvanceForOwner(
        ownerId: ownerId,
        amount: amount,
        buildingId: buildingId,
        notes: notes,
        notesAr: notesAr,
        receiptFilePath: receiptFilePath,
      );
}
