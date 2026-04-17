import 'package:almalakya_mobile/features/tenant/data/datasources/bills_remote_datasource.dart';
import 'package:almalakya_mobile/features/tenant/data/models/utility_bill.dart';

class BillsRepository {
  final BillsRemoteDataSource _dataSource = BillsRemoteDataSource();

  Future<List<UtilityBill>> getBills() => _dataSource.getBills();
  
  Future<UtilityBill> acknowledgeBill({
    required String billId,
    required String recipientId,
    String? response,
    String? responseAr,
  }) => _dataSource.acknowledgeBill(
    billId: billId,
    recipientId: recipientId,
    response: response,
    responseAr: responseAr,
  );
}




