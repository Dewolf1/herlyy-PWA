import { useEffect, useState } from 'react';
import { FirebaseMessaging } from '@capacitor-firebase/messaging';
import { Capacitor } from '@capacitor/core';
import { syncService } from '../services/syncService';

export const useFirebaseMessaging = (userId?: string) => {
    const [token, setToken] = useState<string | null>(null);
    const [permissionGranted, setPermissionGranted] = useState(false);

    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        requestPermissions();

        const messageListener = FirebaseMessaging.addListener('notificationReceived', (event) => {
            console.log('Push notification received:', event);
        });

        const actionListener = FirebaseMessaging.addListener('notificationActionPerformed', (event) => {
            console.log('Push notification action performed:', event);
        });

        return () => {
            messageListener.then(listener => listener.remove());
            actionListener.then(listener => listener.remove());
        };
    }, [userId]);

    const requestPermissions = async () => {
        try {
            const result = await FirebaseMessaging.requestPermissions();
            if (result.receive === 'granted') {
                setPermissionGranted(true);
                const tokenResult = await FirebaseMessaging.getToken();
                setToken(tokenResult.token);
                if (userId) await syncService.savePushToken(userId, tokenResult.token);
                console.log('FCM Token:', tokenResult.token);
            }
        } catch (error) {
            console.error('Failed to request push notification permissions', error);
        }
    };

    return { token, permissionGranted, requestPermissions };
};
