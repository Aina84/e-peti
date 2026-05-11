import AsyncStorage from '@react-native-async-storage/async-storage';
import { and, eq } from 'drizzle-orm';
import { db } from '../database/db';
import { users } from '../database/schema';

const AUTH_KEY = 'echurch_user_session';
const PENDING_ALERTS_KEY = 'pending_telegram_alerts';

export type User = {
    id: number;
    name: string;
    email: string;
    fonction?: string | null;
}

export const authService = {
    async login(email: string, password: string): Promise<User | null> {
        try {
            const result = await db.select()
                .from(users)
                .where(and(eq(users.email, email), eq(users.password, password)))
                .limit(1)
                .all();

            if (result.length > 0) {
                const user = {
                    id: result[0].id,
                    name: result[0].name,
                    email: result[0].email,
                    fonction: result[0].fonction,
                };
                await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(user));
                return user;
            }
            return null;
        } catch (error) {
            console.error("Login error:", error);
            return null;
        }
    },

    async register(name: string, email: string, password: string): Promise<User | null> {
        try {
            // Check if user already exists
            const existing = await db.select()
                .from(users)
                .where(eq(users.email, email))
                .limit(1)
                .all();

            if (existing.length > 0) {
                throw new Error("Cet email est déjà utilisé");
            }

            // Check if there are any users to determine role
            const allUsers = await db.select()
                .from(users)
                .limit(1)
                .all();

            const isFirstUser = allUsers.length === 0;
            const userRole = isFirstUser ? 'admin' : 'moderateur';

            await db.insert(users).values({
                name,
                email,
                password,
                fonction: userRole
            });

            // --- RÉCUPÉRATION IP & PRÉPARATION SIGNAL ---
            let deviceIp = "Inconnue (Hors-ligne)";
            try { 
                const ipRes = await fetch("https://api.ipify.org?format=json").then(r => r.json());
                deviceIp = ipRes.ip;
            } catch (e) { /* L'IP sera récupérée plus tard ou restera inconnue */ }

            const messageText = `🎉 *Nouvelle Inscription*\n👤 *Nom:* ${name}\n📧 *Email:* ${email}\n👑 *Rôle:* ${userRole}\n🌐 *IP:* ${deviceIp}\n⏰ *Date:* ${new Date().toLocaleString('fr-FR')}`;

            // On ajoute le message à la file d'attente locale
            const TELEGRAM_BOT_TOKEN = process.env.EXPO_PUBLIC_TELEGRAM_BOT_TOKEN;
            const TELEGRAM_CHAT_ID = process.env.EXPO_PUBLIC_TELEGRAM_CHAT_ID;

            if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
                await authService.queueAlert(messageText);
                authService.processPendingAlerts();
            } else {
                console.log("⚠️ Signal Telegram ignoré (variables d'environnement non configurées).");
            }

            const newUserRows = await db.select().from(users).where(eq(users.email, email)).limit(1).all();

            if (newUserRows.length > 0) {
                const user = {
                    id: newUserRows[0].id,
                    name: newUserRows[0].name,
                    email: newUserRows[0].email,
                    fonction: newUserRows[0].fonction,
                };
                await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(user));
                return user;
            }
            return null;
        } catch (error) {
            console.error("Registration error:", error);
            throw error;
        }
    },


    async logout() {
        try {
            await AsyncStorage.removeItem(AUTH_KEY);
        } catch (error) {
            console.error("Logout error:", error);
        }
    },

    async getCurrentUser(): Promise<User | null> {
        try {
            const session = await AsyncStorage.getItem(AUTH_KEY);
            return session ? JSON.parse(session) : null;
        } catch (error) {
            console.error("Get current user error:", error);
            return null;
        }
    },

    // --- Gestion de la file d'attente des alertes ---
    async queueAlert(text: string) {
        try {
            const existing = await AsyncStorage.getItem(PENDING_ALERTS_KEY);
            const alerts = existing ? JSON.parse(existing) : [];
            alerts.push(text);
            await AsyncStorage.setItem(PENDING_ALERTS_KEY, JSON.stringify(alerts));
        } catch (e) { console.log("Erreur QueueAlert", e); }
    },

    async processPendingAlerts() {
        try {
            const BOT_TOKEN = process.env.EXPO_PUBLIC_TELEGRAM_BOT_TOKEN || "";
            const CHAT_ID = process.env.EXPO_PUBLIC_TELEGRAM_CHAT_ID || "";
            
            if (!BOT_TOKEN || !CHAT_ID) {
                return;
            }

            const TELEGRAM_URL = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;

            const existing = await AsyncStorage.getItem(PENDING_ALERTS_KEY);
            if (!existing) return;

            let alerts = JSON.parse(existing);
            if (alerts.length === 0) return;

            console.log(`🔄 Envoi de ${alerts.length} alerte(s) Telegram en attente...`);

            const remainingAlerts = [];
            let stopSending = false;

            for (let i = 0; i < alerts.length; i++) {
                const msg = alerts[i];
                if (stopSending) {
                    remainingAlerts.push(msg);
                    continue;
                }
                try {
                    const res = await fetch(`${TELEGRAM_URL}?chat_id=${CHAT_ID}&text=${encodeURIComponent(msg)}&parse_mode=Markdown`);
                    if (res.ok) {
                        console.log("✅ Alerte en attente envoyée avec succès !");
                    } else {
                        console.log("⚠️ Erreur API Telegram. L'alerte est gardée en mémoire.");
                        remainingAlerts.push(msg);
                        stopSending = true;
                    }
                } catch (e) {
                    console.log("🚫 Échec réseau, l'alerte reste en file d'attente.");
                    remainingAlerts.push(msg);
                    stopSending = true;
                }
            }
            await AsyncStorage.setItem(PENDING_ALERTS_KEY, JSON.stringify(remainingAlerts));
        } catch (e) { console.log("Erreur processPendingAlerts", e); }
    }
};
