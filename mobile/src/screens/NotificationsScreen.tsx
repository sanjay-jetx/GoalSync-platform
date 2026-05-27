import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, shadows } from '../theme/colors';
import { useAuthStore } from '../store/authStore';
import { api } from '../services/api';

export default function NotificationsScreen() {
  const { user } = useAuthStore();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const data = await api.getNotifications(user.id);
      // Sort unread first, then by date descending
      const sorted = data.sort((a: any, b: any) => {
        if (a.status === 'unread' && b.status === 'read') return -1;
        if (a.status === 'read' && b.status === 'unread') return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      setNotifications(sorted);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [user]);

  const handleMarkRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const renderNotificationItem = ({ item }: { item: any }) => {
    const isUnread = item.status === 'unread';

    let iconName: keyof typeof Ionicons.glyphMap = 'information-circle';
    let iconColor = colors.primary;

    if (item.type === 'success') {
      iconName = 'checkmark-circle';
      iconColor = colors.success;
    } else if (item.type === 'warning') {
      iconName = 'alert';
      iconColor = colors.warning;
    } else if (item.type === 'error') {
      iconName = 'alert-circle';
      iconColor = colors.danger;
    }

    return (
      <TouchableOpacity
        style={[
          styles.notifCard,
          isUnread ? styles.notifUnread : styles.notifRead,
        ]}
        onPress={() => isUnread && handleMarkRead(item.id)}
        activeOpacity={isUnread ? 0.7 : 1}
      >
        <View style={[styles.statusStrip, { backgroundColor: isUnread ? iconColor : 'transparent' }]} />
        <View style={styles.notifBody}>
          <View style={styles.headerRow}>
            <View style={styles.iconTitleCol}>
              <Ionicons name={iconName} size={18} color={iconColor} style={styles.notifIcon} />
              <Text style={[styles.notifTitle, isUnread ? styles.textBold : null]}>
                {item.title}
              </Text>
            </View>
            {isUnread && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.notifMessage}>{item.message}</Text>
          <Text style={styles.notifTime}>
            {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && notifications.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={notifications}
        renderItem={renderNotificationItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshing={refreshing}
        onRefresh={() => { setRefreshing(true); fetchNotifications(); }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="notifications-off-outline" size={48} color={colors.muted} />
            <Text style={styles.emptyText}>No new notifications.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: spacing.md,
  },
  notifCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    overflow: 'hidden',
    ...shadows.sm,
  },
  notifUnread: {
    borderColor: colors.borderActive,
  },
  notifRead: {
    opacity: 0.75,
  },
  statusStrip: {
    width: 4,
    height: '100%',
  },
  notifBody: {
    flex: 1,
    padding: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  iconTitleCol: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  notifIcon: {
    marginRight: 8,
  },
  notifTitle: {
    color: colors.cream,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  textBold: {
    fontWeight: 'bold',
    color: colors.white,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginLeft: 8,
  },
  notifMessage: {
    color: colors.softText,
    fontSize: 12,
    lineHeight: 18,
    marginVertical: 4,
  },
  notifTime: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    color: colors.softText,
    fontSize: 13,
    marginTop: spacing.md,
  },
});
