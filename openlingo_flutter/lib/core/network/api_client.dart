import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../storage/local_storage.dart';
import 'api_interceptors.dart';

/// API configuration
class ApiConfig {
  static const String baseUrl = 'https://api.openlingo.app/api/v1';
  static const String devBaseUrl = 'http://localhost:5000/api/v1';
  
  static const Duration connectTimeout = Duration(seconds: 30);
  static const Duration receiveTimeout = Duration(seconds: 30);
}

/// Dio client provider
final dioProvider = Provider<Dio>((ref) {
  final dio = Dio(
    BaseOptions(
      baseUrl: ApiConfig.baseUrl,
      connectTimeout: ApiConfig.connectTimeout,
      receiveTimeout: ApiConfig.receiveTimeout,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    ),
  );
  
  // Add interceptors
  dio.interceptors.addAll([
    AuthInterceptor(),
    LoggingInterceptor(),
    ErrorInterceptor(),
  ]);
  
  return dio;
});

/// Auth interceptor - adds token to requests
class AuthInterceptor extends Interceptor {
  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    final token = LocalStorage.accessToken;
    if (token != null) {
      options.headers['Authorization'] = 'Bearer $token';
    }
    handler.next(options);
  }
}

/// Logging interceptor for debugging
class LoggingInterceptor extends Interceptor {
  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    print('🌐 REQUEST[${options.method}] => ${options.uri}');
    handler.next(options);
  }
  
  @override
  void onResponse(Response response, ResponseInterceptorHandler handler) {
    print('✅ RESPONSE[${response.statusCode}] => ${response.requestOptions.uri}');
    handler.next(response);
  }
  
  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    print('❌ ERROR[${err.response?.statusCode}] => ${err.requestOptions.uri}');
    handler.next(err);
  }
}

/// Error interceptor - handles common errors
class ErrorInterceptor extends Interceptor {
  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    // Handle specific error cases
    switch (err.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        // Handle timeout
        handler.next(
          DioException(
            requestOptions: err.requestOptions,
            error: 'Connection timeout. Please check your internet connection.',
            type: err.type,
          ),
        );
        break;
        
      case DioExceptionType.badResponse:
        final statusCode = err.response?.statusCode;
        
        if (statusCode == 401) {
          // Handle unauthorized - trigger logout
          LocalStorage.logout();
          // TODO: Navigate to login
        } else if (statusCode == 403) {
          // Handle forbidden
        } else if (statusCode == 404) {
          // Handle not found
        } else if (statusCode == 500) {
          // Handle server error
        }
        handler.next(err);
        break;
        
      case DioExceptionType.connectionError:
        handler.next(
          DioException(
            requestOptions: err.requestOptions,
            error: 'No internet connection. Please check your network.',
            type: err.type,
          ),
        );
        break;
        
      default:
        handler.next(err);
    }
  }
}
