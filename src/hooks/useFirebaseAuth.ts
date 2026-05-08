import { useState, useEffect } from 'react';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { auth } from '../lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

export const useFirebaseAuth = () => {
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
        try {
            setLoading(true);
            const result = await FirebaseAuthentication.signInWithGoogle();
            console.log('Signed in with Google:', result.user);
            return result.user;
        } catch (error) {
            console.error('Failed to sign in with Google:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const signInWithApple = async () => {
        try {
            setLoading(true);
            const result = await FirebaseAuthentication.signInWithApple();
            console.log('Signed in with Apple:', result.user);
            return result.user;
        } catch (error) {
            console.error('Failed to sign in with Apple:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const signOut = async () => {
        try {
            await FirebaseAuthentication.signOut();
        } catch (error) {
            console.error('Failed to sign out:', error);
        }
    };

    return { user, loading, signInWithGoogle, signInWithApple, signOut };
};
