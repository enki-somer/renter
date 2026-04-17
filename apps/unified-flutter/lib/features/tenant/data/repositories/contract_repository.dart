import 'package:almalakya_mobile/features/tenant/data/datasources/contract_remote_datasource.dart';

class ContractRepository {
  final ContractRemoteDataSource _dataSource = ContractRemoteDataSource();

  Future<String> getContractHTML(String leaseId, {String? version}) =>
      _dataSource.getContractHTML(leaseId, version: version);

  Future<String> getContractPDFPreview(String leaseId) =>
      _dataSource.getContractPDFPreview(leaseId);

  Future<List<int>> downloadContractPDF(String leaseId) =>
      _dataSource.downloadContractPDF(leaseId);
}
