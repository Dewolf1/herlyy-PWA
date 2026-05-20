import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { FirebaseCrashlytics } from '@capacitor-firebase/crashlytics';

/**
 * Native Firebase implementation wrapper for Analytics and Crashlytics.
 * Safe to call on Web (will no-op or use generic web implementation if provided).
 */

// Analytics
export const logEvent = async (name: string, params?: Record<string, any>) => {
    try {
        await FirebaseAnalytics.logEvent({ name, params });
    } catch (error) {
        console.warn(`[Analytics] Failed to log event ${name}`, error);
    }
};

export const setUserId = async (userId: string) => {
    try {
        await FirebaseAnalytics.setUserId({ userId });
    } catch (error) {
        console.warn('[Analytics] Failed to set userId', error);
    }
};

export const setCurrentScreen = async (screenName: string, screenClassOverride?: string) => {
    try {
        await FirebaseAnalytics.logEvent({
            name: 'screen_view',
            params: {
                firebase_screen: screenName,
                firebase_screen_class: screenClassOverride
            }
        });
    } catch (error) {
        console.warn('[Analytics] Failed to set screen name', error);
    }
}

// Crashlytics
export const logCrashlyticsMessage = async (message: string) => {
    try {
        await FirebaseCrashlytics.log({ message });
    } catch (error) {
        console.warn('[Crashlytics] Failed to log message', error);
    }
};

export const recordCrashlyticsException = async (error: Error) => {
    try {
        await FirebaseCrashlytics.recordException({
            message: error.message,
            stacktrace: error.stack?.split('\n').map(line => {
                return {
                    className: 'Unknown',
                    methodName: 'Unknown',
                    fileName: 'Unknown',
                    lineNumber: 0,
                } // Simplified stack trace for demo
            }) || []
        });
    } catch (e) {
        console.warn('[Crashlytics] Failed to record exception', e);
    }
};

export const setCrashlyticsUserId = async (userId: string) => {
    try {
        await FirebaseCrashlytics.setUserId({ userId });
    } catch (error) {
        console.warn('[Crashlytics] Failed to set userId', error);
    }
};
