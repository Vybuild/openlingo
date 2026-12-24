import 'package:hive_flutter/hive_flutter.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Local storage wrapper for app preferences and cached data
class LocalStorage {
  static late SharedPreferences _prefs;
  static late Box _settingsBox;
  static late Box _cacheBox;
  
  static const String _settingsBoxName = 'settings';
  static const String _cacheBoxName = 'cache';
  
  // Keys
  static const String keyIsFirstLaunch = 'is_first_launch';
  static const String keyUserId = 'user_id';
  static const String keyAccessToken = 'access_token';
  static const String keyRefreshToken = 'refresh_token';
  static const String keyActiveCourseId = 'active_course_id';
  static const String keyPreferredScript = 'preferred_script';
  static const String keyDailyGoal = 'daily_goal';
  static const String keyNotificationsEnabled = 'notifications_enabled';
  static const String keyDarkMode = 'dark_mode';
  static const String keyLocale = 'locale';
  static const String keyLastSyncTime = 'last_sync_time';
  
  /// Initialize storage
  static Future<void> init() async {
    _prefs = await SharedPreferences.getInstance();
    _settingsBox = await Hive.openBox(_settingsBoxName);
    _cacheBox = await Hive.openBox(_cacheBoxName);
  }
  
  // ============================================================================
  // PREFERENCES
  // ============================================================================
  
  static bool get isFirstLaunch => _prefs.getBool(keyIsFirstLaunch) ?? true;
  static Future<void> setFirstLaunchComplete() async {
    await _prefs.setBool(keyIsFirstLaunch, false);
  }
  
  static String? get userId => _prefs.getString(keyUserId);
  static Future<void> setUserId(String? value) async {
    if (value == null) {
      await _prefs.remove(keyUserId);
    } else {
      await _prefs.setString(keyUserId, value);
    }
  }
  
  static String? get accessToken => _prefs.getString(keyAccessToken);
  static Future<void> setAccessToken(String? value) async {
    if (value == null) {
      await _prefs.remove(keyAccessToken);
    } else {
      await _prefs.setString(keyAccessToken, value);
    }
  }
  
  static int? get activeCourseId => _prefs.getInt(keyActiveCourseId);
  static Future<void> setActiveCourseId(int? value) async {
    if (value == null) {
      await _prefs.remove(keyActiveCourseId);
    } else {
      await _prefs.setInt(keyActiveCourseId, value);
    }
  }
  
  static String get preferredScript => _prefs.getString(keyPreferredScript) ?? 'latin';
  static Future<void> setPreferredScript(String value) async {
    await _prefs.setString(keyPreferredScript, value);
  }
  
  static int get dailyGoal => _prefs.getInt(keyDailyGoal) ?? 20;
  static Future<void> setDailyGoal(int value) async {
    await _prefs.setInt(keyDailyGoal, value);
  }
  
  static bool get notificationsEnabled => _prefs.getBool(keyNotificationsEnabled) ?? true;
  static Future<void> setNotificationsEnabled(bool value) async {
    await _prefs.setBool(keyNotificationsEnabled, value);
  }
  
  static bool get isDarkMode => _prefs.getBool(keyDarkMode) ?? false;
  static Future<void> setDarkMode(bool value) async {
    await _prefs.setBool(keyDarkMode, value);
  }
  
  static String get locale => _prefs.getString(keyLocale) ?? 'en';
  static Future<void> setLocale(String value) async {
    await _prefs.setString(keyLocale, value);
  }
  
  // ============================================================================
  // CACHE
  // ============================================================================
  
  static Future<void> cacheData(String key, dynamic value) async {
    await _cacheBox.put(key, value);
  }
  
  static T? getCachedData<T>(String key) {
    return _cacheBox.get(key) as T?;
  }
  
  static Future<void> clearCache() async {
    await _cacheBox.clear();
  }
  
  static DateTime? get lastSyncTime {
    final timestamp = _prefs.getInt(keyLastSyncTime);
    return timestamp != null ? DateTime.fromMillisecondsSinceEpoch(timestamp) : null;
  }
  
  static Future<void> setLastSyncTime(DateTime time) async {
    await _prefs.setInt(keyLastSyncTime, time.millisecondsSinceEpoch);
  }
  
  // ============================================================================
  // CLEAR ALL
  // ============================================================================
  
  static Future<void> clearAll() async {
    await _prefs.clear();
    await _settingsBox.clear();
    await _cacheBox.clear();
  }
  
  static Future<void> logout() async {
    await _prefs.remove(keyUserId);
    await _prefs.remove(keyAccessToken);
    await _prefs.remove(keyRefreshToken);
    await clearCache();
  }
}
