class Collector {
  final String id;
  final String name;
  final String? phone;

  Collector({
    required this.id,
    required this.name,
    this.phone,
  });

  factory Collector.fromJson(Map<String, dynamic> json) {
    return Collector(
      id: json['id']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      phone: json['phone']?.toString(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'phone': phone,
    };
  }
}
