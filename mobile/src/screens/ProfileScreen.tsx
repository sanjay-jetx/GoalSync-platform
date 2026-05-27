import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, shadows } from '../theme/colors';
import { useAuthStore } from '../store/authStore';

export default function ProfileScreen() {
  const { user, logout, switchRole } = useAuthStore();

  const handleLogout = () => {
    logout();
  };

  const getRoleIcon = (role: string) => {
    if (role === 'admin') return 'ribbon';
    if (role === 'manager') return 'people-circle';
    return 'person';
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Profile Header Info Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <Ionicons name={getRoleIcon(user?.role || '')} size={44} color={colors.primary} />
        </View>
        <Text style={styles.userName}>{user?.name}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
        
        <View style={styles.metadataBadgeRow}>
          <View style={styles.metaBadge}>
            <Text style={styles.metaBadgeText}>{user?.role.toUpperCase()}</Text>
          </View>
          <View style={[styles.metaBadge, { borderColor: colors.borderActive }]}>
            <Text style={[styles.metaBadgeText, { color: colors.cream }]}>{user?.department}</Text>
          </View>
        </View>
      </View>

      {/* Demo Multi-role Context Switcher Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🛡️ Demo Role Switcher</Text>
        <Text style={styles.cardDesc}>
          Simulate different corporate access permissions. Tapping a role instantly updates the dashboard metrics, objectives, approvals, and escalations lists.
        </Text>

        <View style={styles.switcherRow}>
          <TouchableOpacity
            style={[styles.switcherButton, user?.role === 'employee' && styles.switcherButtonActive]}
            onPress={() => switchRole('employee')}
          >
            <Ionicons 
              name="person" 
              size={18} 
              color={user?.role === 'employee' ? colors.background : colors.primary} 
            />
            <Text style={[styles.switcherText, user?.role === 'employee' && styles.switcherTextActive]}>
              Employee
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.switcherButton, user?.role === 'manager' && styles.switcherButtonActive]}
            onPress={() => switchRole('manager')}
          >
            <Ionicons 
              name="people" 
              size={18} 
              color={user?.role === 'manager' ? colors.background : colors.primary} 
            />
            <Text style={[styles.switcherText, user?.role === 'manager' && styles.switcherTextActive]}>
              Manager
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.switcherButton, user?.role === 'admin' && styles.switcherButtonActive]}
            onPress={() => switchRole('admin')}
          >
            <Ionicons 
              name="ribbon" 
              size={18} 
              color={user?.role === 'admin' ? colors.background : colors.primary} 
            />
            <Text style={[styles.switcherText, user?.role === 'admin' && styles.switcherTextActive]}>
              HR Admin
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Preferences Section */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Application Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Version</Text>
          <Text style={styles.infoVal}>1.0.0 (Release Build)</Text>
        </View>
        <View style={styles.infoDivider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Database Environment</Text>
          <Text style={styles.infoVal}>Local SQLite / Offline Sync</Text>
        </View>
        <View style={styles.infoDivider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Entra ID SSO Status</Text>
          <Text style={[styles.infoVal, { color: colors.success }]}>Connected</Text>
        </View>
      </View>

      {/* Logout Action Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={colors.danger} />
        <Text style={styles.logoutButtonText}>Log Out from Portal</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.md,
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  userName: {
    color: colors.cream,
    fontSize: 18,
    fontWeight: 'bold',
  },
  userEmail: {
    color: colors.softText,
    fontSize: 12,
    marginTop: 4,
  },
  metadataBadgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: spacing.md,
  },
  metaBadge: {
    borderColor: colors.primary,
    borderWidth: 1,
    backgroundColor: 'rgba(201, 155, 106, 0.05)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  metaBadgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  cardTitle: {
    color: colors.cream,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  cardDesc: {
    color: colors.softText,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  switcherRow: {
    flexDirection: 'row',
    gap: 8,
  },
  switcherButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    borderColor: colors.border,
    borderWidth: 1,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  switcherButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  switcherText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: 'bold',
  },
  switcherTextActive: {
    color: colors.background,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  infoLabel: {
    color: colors.softText,
    fontSize: 12,
  },
  infoVal: {
    color: colors.cream,
    fontSize: 12,
    fontWeight: '500',
  },
  infoDivider: {
    height: 1,
    backgroundColor: colors.border,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.dangerBg,
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 14,
    gap: 8,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  logoutButtonText: {
    color: colors.cream,
    fontSize: 13,
    fontWeight: 'bold',
  },
});
