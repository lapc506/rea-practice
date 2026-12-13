import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:test/test.dart';

/// Modelo local análogo al de la app (`CategoryOption`).
/// Campos según `website/openapi.json` (`Category`): id_Category/name/isActive.
class CategoryOption {
  const CategoryOption({
    required this.idCategory,
    required this.name,
    required this.isActive,
  });

  final int idCategory;
  final String name;
  final bool isActive;

  factory CategoryOption.fromJson(Map<String, dynamic> json) {
    return CategoryOption(
      idCategory: (json['id_Category'] as num).toInt(),
      name: json['name'] as String,
      isActive: json['isActive'] as bool,
    );
  }

  @override
  String toString() =>
      'CategoryOption(id_Category: $idCategory, name: $name, isActive: $isActive)';
}

String _preview(Object? value, {int max = 1200}) {
  final text = value is String ? value : jsonEncode(value);
  return text.length <= max ? text : '${text.substring(0, max)}...[truncado len=${text.length}]';
}

void main() {
  late Dio dio;

  setUpAll(() {
    // Instancia Dio compartida, análoga a `core/network/dio_client.dart` de la
    // app, pero sin interceptores de auth/sesión: los checks públicos no los
    // requieren (y el check 6 verifica justamente la ausencia de token).
    // Se deja `validateStatus` por defecto: 401/403/404 lanzan DioException.
    dio = Dio(
      BaseOptions(
        baseUrl: 'https://cccbr-prod-api.azurewebsites.net/api',
        headers: {'Accept': 'application/json'},
        connectTimeout: const Duration(seconds: 15),
        receiveTimeout: const Duration(seconds: 60),
        sendTimeout: const Duration(seconds: 15),
      ),
    );
  });

  tearDownAll(() {
    dio.close(force: true);
  });

  group('CCCBR API dogfood (Dart/Dio)', () {
    test('1 GET /Category/get-all -> 200, 59 y Apartamento id 23', () async {
      final res = await dio.get<dynamic>('/Category/get-all');
      print('[1] status=${res.statusCode} dataType=${res.data.runtimeType}');
      print('[1] preview=${_preview(res.data, max: 600)}');

      expect(res.statusCode, 200);
      expect(res.data, isA<List>(), reason: 'openapi.json: array de Category');

      final raw = res.data as List;
      print('[1] length=${raw.length}');
      expect(raw.length, 59, reason: 'openapi.json: "Listar categorías (59)"');

      final categories = raw
          .map((e) => CategoryOption.fromJson(Map<String, dynamic>.from(e as Map)))
          .toList();
      print('[1] mapeadas=${categories.length} primera=${categories.first}');

      final apartamento =
          categories.where((c) => c.idCategory == 23).toList();
      print('[1] id_Category==23 -> $apartamento');
      expect(apartamento, hasLength(1));
      expect(apartamento.single.name, 'Apartamento');
      expect(apartamento.single.isActive, isTrue);
    });

    test('2 GET /Mode/get-all -> descripciones contienen Venta y Alquiler', () async {
      final res = await dio.get<dynamic>('/Mode/get-all');
      print('[2] status=${res.statusCode} data=${_preview(res.data)}');

      expect(res.statusCode, 200);
      expect(res.data, isA<List>());

      final raw = res.data as List;
      if (raw.isNotEmpty) {
        print('[2] claves item0=${(raw.first as Map).keys.toList()}');
      }
      final descriptions = raw
          .map((e) => (e as Map)['description'] as String?)
          .whereType<String>()
          .toList();
      print('[2] descriptions=$descriptions');
      expect(descriptions, containsAll(<String>['Venta', 'Alquiler']));
    });

    test('3 GET /exchange-rate/current -> buyRate/sellRate > 0', () async {
      final res = await dio.get<dynamic>('/exchange-rate/current');
      print('[3] status=${res.statusCode} data=${_preview(res.data)}');

      expect(res.statusCode, 200);
      expect(res.data, isA<Map>());

      final data = Map<String, dynamic>.from(res.data as Map);
      print('[3] claves=${data.keys.toList()}');
      final buyRate = data['buyRate'] as num;
      final sellRate = data['sellRate'] as num;
      print('[3] buyRate=$buyRate sellRate=$sellRate date=${data['date']} id=${data['id']}');
      expect(buyRate, greaterThan(0));
      expect(sellRate, greaterThan(0));
    });

    test('4 GET /PropertyAd/active/categories -> counts["23"] >= 1', () async {
      final res = await dio.get<dynamic>(
        '/PropertyAd/active/categories',
        queryParameters: {
          'brandIds': 1,
          'province': 'Heredia',
          'typeOperation': 'Alquiler',
        },
      );
      print('[4] status=${res.statusCode} data=${_preview(res.data)}');

      expect(res.statusCode, 200);
      expect(res.data, isA<Map>());

      final data = Map<String, dynamic>.from(res.data as Map);
      print('[4] claves=${data.keys.toList()} total=${data['total']} counts=${data['counts']}');
      expect(data['counts'], isA<Map>(),
          reason: 'openapi.json ActiveCategories.counts: categoryId -> int');

      final counts = Map<String, dynamic>.from(data['counts'] as Map);
      final count23 = counts['23'];
      print('[4] counts["23"]=$count23 (total=${data['total']})');
      expect(count23, isNotNull, reason: 'counts debe contener la clave "23"');
      expect((count23 as num).toInt(), greaterThanOrEqualTo(1));
    });

    test('5 GET /PropertyAd/smart-search -> 200 (descubrimiento)', () async {
      final res = await dio.get<dynamic>(
        '/PropertyAd/smart-search',
        queryParameters: {
          'page': 1,
          'pageSize': 15,
          'sortBy': 'price-low',
          'typeOperation': 'Alquiler',
          'categoryIds': '23',
          'brandIds': '1',
          'province': 'Heredia',
        },
      );
      print('[5] status=${res.statusCode} dataType=${res.data.runtimeType}');

      expect(res.statusCode, 200);
      expect(res.data, anyOf(isA<Map>(), isA<List>()),
          reason: 'descubrimiento: no se asume esquema cerrado');

      if (res.data is Map) {
        final data = Map<String, dynamic>.from(res.data as Map);
        print('[5] clavesTopLevel=${data.keys.toList()}');
        for (final entry in data.entries) {
          final v = entry.value;
          if (v is List) {
            print('[5] ${entry.key}: List len=${v.length}');
          } else if (v is Map) {
            print('[5] ${entry.key}: Map claves=${v.keys.toList()}');
          } else {
            print('[5] ${entry.key}: ${v.runtimeType} = $v');
          }
        }
        // Cantidad de items: búsqueda best-effort de una lista top-level,
        // sin fallar el test por el nombre concreto de la clave.
        const candidates = ['items', 'data', 'results', 'ads', 'content', 'list'];
        int? itemCount;
        String? itemKey;
        for (final key in candidates) {
          final v = data[key];
          if (v is List) {
            itemKey = key;
            itemCount = v.length;
            break;
          }
        }
        print('[5] items[key=$itemKey] count=$itemCount totalCount=${data['totalCount']}');
        if (itemCount != null && itemCount > 0) {
          final first = (data[itemKey] as List).first;
          if (first is Map) {
            print('[5] item0 claves=${first.keys.toList()}');
          }
        }
      } else if (res.data is List) {
        final list = res.data as List;
        print('[5] topLevelList len=${list.length}');
      }
    }, timeout: const Timeout(Duration(seconds: 90)));

    test('6 GET /brokers/me sin token -> DioException 401/403 (200 = FAIL seguridad)', () async {
      Response<dynamic>? response;
      DioException? error;
      try {
        response = await dio.get<dynamic>('/brokers/me');
        print('[6] INESPERADO status=${response.statusCode} data=${_preview(response.data, max: 800)}');
      } on DioException catch (e) {
        error = e;
        print('[6] DioException type=${e.type} status=${e.response?.statusCode} '
            'data=${_preview(e.response?.data)} message=${e.message}');
      }

      expect(response, isNull,
          reason: 'sin token /brokers/me no debe responder 200 (FAIL de seguridad)');
      expect(error, isA<DioException>());
      expect(error!.response, isNotNull,
          reason: 'debe haber respuesta HTTP, no error de transporte');
      expect(error.response!.statusCode, isIn([401, 403]),
          reason: 'esperado 401 o 403 sin token');
    });

    test('7 GET /ruta-no-existe-dogfood -> 404 {message,statusCode}', () async {
      Response<dynamic>? response;
      DioException? error;
      try {
        response = await dio.get<dynamic>('/ruta-no-existe-dogfood');
        print('[7] respuesta sin excepcion status=${response.statusCode} '
            'data=${_preview(response.data)}');
      } on DioException catch (e) {
        error = e;
        print('[7] DioException type=${e.type} status=${e.response?.statusCode} '
            'data=${_preview(e.response?.data)}');
      }

      final status = error?.response?.statusCode ?? response?.statusCode;
      final body = error?.response?.data ?? response?.data;
      print('[7] statusFinal=$status body=${_preview(body)}');

      expect(status, 404);
      expect(body, isA<Map>(), reason: 'body de error JSON tipo ErrorResp');
      final map = Map<String, dynamic>.from(body as Map);
      print('[7] clavesBody=${map.keys.toList()} message=${map['message']} statusCode=${map['statusCode']} error=${map['error']}');
      expect(map['statusCode'], 404);
      expect(map['message'], isA<String>());
      expect(map['message'] as String, contains('/ruta-no-existe-dogfood'));
    });
  });
}
