import { Colors } from '@/constants/Colors';
import { notificationService } from '@/lib/services/notificationService';
import { Notification } from '@/types';
import { CheckAll } from '@tamagui/lucide-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    Button,
    Card,
    ScrollView,
    Spinner,
    Text,
    XStack,
    YStack,
} from 'tamagui';

/**
 * Notifications Screen - Display user notifications
 */
export default function NotificationsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const notifs = await notificationService.list();
      setNotifications(notifs);
      const unread = notifs.filter(n => !n.isRead).length;
      setUnreadCount(unread);
    } catch (err) {
      console.error('Error loading notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      loadNotifications();
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleNotificationPress = (notif: Notification) => {
    if (notif.data?.petitionId) {
      router.push(`/petition/${notif.data.petitionId}`);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'signature':
        return '✍️';
      case 'goal_reached':
        return '🎯';
      case 'answer':
        return '💬';
      case 'trending':
        return '🔥';
      case 'petition_created':
        return '🎉';
      default:
        return '📢';
    }
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: Colors.surface }}>
      <ScrollView backgroundColor="$surface" flex={1}>
        <YStack padding="$4" gap="$4">
          {/* Header */}
          <XStack justifyContent="space-between" alignItems="center">
            <YStack gap="$1">
              <Text fontSize={24} fontWeight="700" color="$onSurface">
                Notifications
              </Text>
              {unreadCount > 0 && (
                <Text fontSize={12} color="$primary">
                  {unreadCount} non lu{unreadCount > 1 ? 's' : ''}
                </Text>
              )}
            </YStack>
            {unreadCount > 0 && (
              <Button
                onPress={handleMarkAllAsRead}
                paddingHorizontal="$3"
                paddingVertical="$2"
                borderRadius={6}
                backgroundColor="$surfaceContainer"
                pressStyle={{ opacity: 0.8 }}
              >
                <XStack gap="$2" alignItems="center">
                  <CheckAll size={16} color="$primary" />
                  <Text fontSize={11} fontWeight="600" color="$primary">
                    Tous lu
                  </Text>
                </XStack>
              </Button>
            )}
          </XStack>

          {/* Notifications List */}
          {loading ? (
            <YStack alignItems="center" padding="$8">
              <Spinner color="$primary" />
            </YStack>
          ) : notifications.length === 0 ? (
            <Card padding="$6" backgroundColor="$surfaceContainer">
              <YStack alignItems="center" gap="$2">
                <Text fontSize={32}>🔔</Text>
                <Text color="$onSurfaceVariant" textAlign="center" fontSize={14}>
                  Pas de notifications pour le moment
                </Text>
              </YStack>
            </Card>
          ) : (
            <YStack gap="$2">
              {notifications.map((notif) => (
                <NotificationItem
                  key={notif.id}
                  notification={notif}
                  onPress={() => handleNotificationPress(notif)}
                />
              ))}
            </YStack>
          )}
        </YStack>
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Single Notification Item
 */
function NotificationItem({
  notification,
  onPress,
}: {
  notification: Notification;
  onPress: () => void;
}) {
  const getTypeEmoji = (type: string) => {
    switch (type) {
      case 'signature':
        return '✍️';
      case 'goal_reached':
        return '🎯';
      case 'answer':
        return '💬';
      case 'trending':
        return '🔥';
      case 'petition_created':
        return '🎉';
      default:
        return '📢';
    }
  };

  return (
    <Card
      onPress={onPress}
      padding="$3"
      backgroundColor={notification.isRead ? '$surfaceContainer' : 'rgba(68, 216, 241, 0.05)'}
      borderRadius={8}
      borderWidth={notification.isRead ? 0 : 1}
      borderColor="$primary"
      cursor="pointer"
      pressStyle={{ opacity: 0.8 }}
      gap="$2"
    >
      <XStack gap="$3" alignItems="flex-start">
        {/* Icon */}
        <Text fontSize={24}>{getTypeEmoji(notification.type)}</Text>

        {/* Content */}
        <YStack flex={1} gap="$1">
          <XStack justifyContent="space-between" alignItems="flex-start">
            <Text fontSize={13} fontWeight="700" color="$onSurface" flex={1}>
              {notification.title}
            </Text>
            {!notification.isRead && (
              <YStack
                width={8}
                height={8}
                borderRadius={4}
                backgroundColor="$primary"
                marginLeft="$2"
              />
            )}
          </XStack>
          <Text fontSize={12} color="$onSurfaceVariant">
            {notification.body}
          </Text>
          <Text fontSize={10} color="$onSurfaceVariant" marginTop="$1">
            {getTimeAgo(notification.createdAt)}
          </Text>
        </YStack>
      </XStack>
    </Card>
  );
}

/**
 * Format time ago
 */
function getTimeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'À l\'instant';
  if (seconds < 3600) return `il y a ${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `il y a ${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `il y a ${Math.floor(seconds / 86400)}j`;
  return date.toLocaleDateString('fr-FR');
}

