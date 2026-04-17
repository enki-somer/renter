import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/features/tenant/data/repositories/contract_repository.dart';

// Repository provider
final contractRepositoryProvider = Provider<ContractRepository>((ref) {
  return ContractRepository();
});

// Contract HTML provider
final contractHTMLProvider = FutureProvider.family<String, ContractHTMLParams>((ref, params) async {
  final repository = ref.read(contractRepositoryProvider);
  return repository.getContractHTML(params.leaseId, version: params.version);
});

class ContractHTMLParams {
  final String leaseId;
  final String? version;

  ContractHTMLParams({
    required this.leaseId,
    this.version,
  });

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is ContractHTMLParams &&
          runtimeType == other.runtimeType &&
          leaseId == other.leaseId &&
          version == other.version;

  @override
  int get hashCode => leaseId.hashCode ^ version.hashCode;
}

// Contract PDF preview provider
final contractPDFProvider = FutureProvider.family<String, String>((ref, leaseId) async {
  final repository = ref.read(contractRepositoryProvider);
  return repository.getContractPDFPreview(leaseId);
});
