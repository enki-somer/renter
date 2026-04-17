import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../config/app_config.dart';

class SecureStorage {
  static final SecureStorage _instance = SecureStorage._internal();
  factory SecureStorage() => _instance;
  SecureStorage._internal();

  final _storage = const FlutterSecureStorage(
    aOptions: AndroidOptions(
      encryptedSharedPreferences: true,
    ),
    iOptions: IOSOptions(
      accessibility: KeychainAccessibility.first_unlock_this_device,
    ),
  );

  // Token operations
  Future<void> saveToken(String token) async {
    await _storage.write(key: AppConfig.tokenStorageKey, value: token);
  }

  Future<String?> getToken() async {
    return await _storage.read(key: AppConfig.tokenStorageKey);
  }

  Future<void> deleteToken() async {
    await _storage.delete(key: AppConfig.tokenStorageKey);
  }

  Future<void> clearAll() async {
    await _storage.deleteAll();
  }
}
