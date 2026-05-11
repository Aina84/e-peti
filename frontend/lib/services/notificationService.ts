import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Configuration globale des notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const notificationService = {
  /**
   * Demande les permissions de notifications à l'utilisateur
   */
  async requestPermissions() {
    if (Platform.OS === "web") return false;
    
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    return finalStatus === "granted";
  },

  /**
   * Annule toutes les notifications existantes
   */
  async cancelAllNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },

  /**
   * Programme une notification hebdomadaire récurrente
   * @param id Identifiant unique de l'activité
   * @param title Titre de la notification
   * @param body Corps de la notification
   * @param day Jour de la semaine (1: Dimanche, 2: Lundi, ..., 7: Samedi)
   * @param hour Heure (0-23)
   * @param minute Minute (0-59)
   */
  async scheduleWeeklyNotification(
    id: string,
    title: string,
    body: string,
    day: number,
    hour: number,
    minute: number
  ) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `🔔 Rappel : ${title}`,
          body: body || "Votre activité va commencer.",
          data: { id },
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: day,
          hour: hour,
          minute: minute,
        },
      });
    } catch (error) {
      console.error("Error scheduling notification:", error);
    }
  },

  /**
   * Synchronise toutes les notifications basées sur un tableau de ScheduleItem
   */
  async syncScheduleNotifications(schedule: any[]) {
    // 1. Annuler tout l'ancien pour éviter les doublons
    await this.cancelAllNotifications();

    // 2. Mapper les jours au format expo-notifications (1: Dimanche -> 7: Samedi)
    const DAY_MAP: Record<string, number> = {
      "Dimanche": 1,
      "Lundi": 2,
      "Mardi": 3,
      "Mercredi": 4,
      "Jeudi": 5,
      "Vendredi": 6,
      "Samedi": 7,
    };

    // 3. Programmer chaque élément
    for (const item of schedule) {
      const [h, m] = item.heure.split(":").map(Number);
      const dayIdx = DAY_MAP[item.jour];

      if (dayIdx && !isNaN(h) && !isNaN(m)) {
        await this.scheduleWeeklyNotification(
          item.id,
          item.titre,
          item.description || item.type,
          dayIdx,
          h,
          m
        );
      }
    }
    
    console.log(`Notifications synchronisées : ${schedule.length} éléments programmés.`);
  },
};
