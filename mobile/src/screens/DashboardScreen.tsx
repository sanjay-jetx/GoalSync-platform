import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  RefreshControl, 
  ActivityIndicator, 
  FlatList 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, shadows } from '../theme/colors';
import { useAuthStore } from '../store/authStore';
import { api } from '../services/api';
import GoalCard from '../components/GoalCard';
import { CircularProgress } from '../components/ProgressIndicator';

export default function DashboardScreen({ navigation }: any) {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [goals, setGoals] = useState<any[]>([]);
  const [escalations, setEscalations] = useState<any[]>([]);

  const fetchDashboardData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      if (user.role === 'employee') {
        const [userStats, userGoals] = await Promise.all([
          api.getStats(user.id),
          api.getGoals(user.id)
        ]);
        setStats(userStats);
        setGoals(userGoals);
      } else if (user.role === 'manager') {
        // Manager stats
        const allGoals = await api.getGoals('usr-manager');
        const pending = allGoals.filter(g => g.status === 'submitted');
        setGoals(pending); // Show pending review queue
        setStats({
          teamGoals: allGoals.length,
          pendingReviews: pending.length,
          turnaround: 3, // Days
          approvalRate: 85,
        });
      } else if (user.role === 'admin') {
        // Admin stats
        const { escalations: escList } = await api.getEscalations();
        setEscalations(escList.filter(e => e.status === 'open'));
        setStats({
          activeEscalations: escList.filter(e => e.status === 'open').length,
          complianceRate: 92,
          openRequests: 4,
          overdueSubmissions: 2,
        });
      }
    } catch (e) {
      console.error('Error fetching dashboard stats', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const handleResolveEscalation = async (id: string) => {
    try {
      await api.resolveEscalation(id);
      fetchDashboardData();
    } catch (e) {
      console.error(e);
    }
  };

  const renderHeader = () => {
    return (
      <View style={styles.welcomeBanner}>
        <View style={styles.welcomeInfo}>
          <Text style={styles.greeting}>Welcome,</Text>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.deptLabel}>{user?.department.toUpperCase()}</Text>
        </View>
        <View style={styles.roleBadgeContainer}>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{user?.role.toUpperCase()}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Fetching portal analytics...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      {renderHeader()}

      {/* 1. EMPLOYEE VIEW */}
      {user?.role === 'employee' && (
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>Performance Snapshot</Text>
          <View style={styles.statsOverviewRow}>
            <View style={styles.statBox}>
              <CircularProgress progress={stats?.avgProgress || 0} />
            </View>
            <View style={styles.metricsBox}>
              <View style={styles.metricItem}>
                <Ionicons name="barbell-outline" size={16} color={colors.primary} />
                <Text style={styles.metricLabel}>Weightage: <Text style={styles.metricVal}>{stats?.totalWeightage || 0}/100%</Text></Text>
              </View>
              <View style={styles.metricItem}>
                <Ionicons name="document-text-outline" size={16} color={colors.primary} />
                <Text style={styles.metricLabel}>Total Goals: <Text style={styles.metricVal}>{stats?.total || 0}</Text></Text>
              </View>
              <View style={styles.metricItem}>
                <Ionicons name="checkmark-done-circle-outline" size={16} color={colors.success} />
                <Text style={styles.metricLabel}>Approved: <Text style={styles.metricVal}>{stats?.approved || 0}</Text></Text>
              </View>
            </View>
          </View>

          <View style={styles.goalsHeader}>
            <Text style={styles.sectionTitle}>Your Objectives</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Goals')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {goals.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="documents-outline" size={40} color={colors.muted} />
              <Text style={styles.emptyStateText}>No goals created yet. Head to the Goals tab to add objectives.</Text>
            </View>
          ) : (
            goals.slice(0, 3).map((goal) => (
              <GoalCard 
                key={goal.id} 
                goal={goal} 
                onPress={() => navigation.navigate('Goals')}
              />
            ))
          )}
        </View>
      )}

      {/* 2. MANAGER VIEW */}
      {user?.role === 'manager' && (
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>Team Metrics</Text>
          <View style={styles.gridContainer}>
            <View style={styles.gridCard}>
              <Ionicons name="people" size={24} color={colors.primary} />
              <Text style={styles.gridNum}>{stats?.teamGoals || 0}</Text>
              <Text style={styles.gridLabel}>Active Team Goals</Text>
            </View>
            <View style={styles.gridCard}>
              <Ionicons name="time" size={24} color={colors.warning} />
              <Text style={styles.gridNum}>{stats?.pendingReviews || 0}</Text>
              <Text style={styles.gridLabel}>Awaiting Reviews</Text>
            </View>
            <View style={styles.gridCard}>
              <Ionicons name="hourglass" size={24} color={colors.info} />
              <Text style={styles.gridNum}>{stats?.turnaround || 0}d</Text>
              <Text style={styles.gridLabel}>Avg Review Turnaround</Text>
            </View>
            <View style={styles.gridCard}>
              <Ionicons name="ribbon" size={24} color={colors.success} />
              <Text style={styles.gridNum}>{stats?.approvalRate || 0}%</Text>
              <Text style={styles.gridLabel}>Approval Rate</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Pending Review Queue ({goals.length})</Text>
          {goals.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="checkmark-circle-outline" size={40} color={colors.success} />
              <Text style={styles.emptyStateText}>Inbox clean! No team goal sheets pending review.</Text>
            </View>
          ) : (
            goals.map((g) => (
              <View key={g.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <Text style={styles.empName}>Arjun Patel</Text>
                  <Text style={styles.empDept}>Technology</Text>
                </View>
                <Text style={styles.reviewTitle}>{g.goalTitle}</Text>
                <Text style={styles.reviewSub}>Weight: {g.weightage}% | UOM: {g.uomType}</Text>
                <View style={styles.reviewActions}>
                  <TouchableOpacity 
                    style={[styles.btnAction, styles.btnApprove]}
                    onPress={async () => {
                      await api.performCheckin(g.id, 'Q1', g.target, 'completed'); // Mock approval sets target
                      fetchDashboardData();
                    }}
                  >
                    <Text style={styles.btnActionText}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.btnAction, styles.btnRework]}>
                    <Text style={styles.btnActionText}>Rework</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      )}

      {/* 3. HR / ADMIN VIEW */}
      {user?.role === 'admin' && (
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>Global Compliance Metrics</Text>
          <View style={styles.gridContainer}>
            <View style={styles.gridCard}>
              <Ionicons name="alert-circle" size={24} color={colors.danger} />
              <Text style={styles.gridNum}>{stats?.activeEscalations || 0}</Text>
              <Text style={styles.gridLabel}>Active Escalations</Text>
            </View>
            <View style={styles.gridCard}>
              <Ionicons name="analytics" size={24} color={colors.success} />
              <Text style={styles.gridNum}>{stats?.complianceRate || 0}%</Text>
              <Text style={styles.gridLabel}>Compliance Score</Text>
            </View>
            <View style={styles.gridCard}>
              <Ionicons name="help-circle" size={24} color={colors.info} />
              <Text style={styles.gridNum}>{stats?.openRequests || 0}</Text>
              <Text style={styles.gridLabel}>Open Inquiries</Text>
            </View>
            <View style={styles.gridCard}>
              <Ionicons name="notifications-off" size={24} color={colors.warning} />
              <Text style={styles.gridNum}>{stats?.overdueSubmissions || 0}</Text>
              <Text style={styles.gridLabel}>Overdue Drafts</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Active SLA Breaches ({escalations.length})</Text>
          {escalations.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="shield-checkmark" size={40} color={colors.success} />
              <Text style={styles.emptyStateText}>All SLAs are fully compliant. No escalations.</Text>
            </View>
          ) : (
            escalations.map((esc) => (
              <View key={esc.id} style={styles.escCard}>
                <View style={styles.escHeader}>
                  <Text style={styles.escBadge}>LEVEL {esc.escalationLevel}</Text>
                  <Text style={styles.escDays}>{esc.daysOverdue} Days Overdue</Text>
                </View>
                <Text style={styles.escTitle}>{esc.employee} ({esc.department})</Text>
                <Text style={styles.escReason}>{esc.reason}</Text>
                <View style={styles.escActions}>
                  <TouchableOpacity 
                    style={styles.escButton}
                    onPress={() => handleResolveEscalation(esc.id)}
                  >
                    <Ionicons name="checkmark-circle" size={14} color={colors.primary} />
                    <Text style={styles.escButtonText}>Resolve</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      )}
    </ScrollView>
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
  loadingText: {
    color: colors.softText,
    fontSize: 13,
    marginTop: spacing.md,
  },
  welcomeBanner: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    padding: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeInfo: {
    flex: 1,
  },
  greeting: {
    color: colors.softText,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  userName: {
    color: colors.cream,
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 2,
  },
  deptLabel: {
    color: colors.primary,
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginTop: 4,
  },
  roleBadgeContainer: {
    marginLeft: spacing.md,
  },
  roleBadge: {
    backgroundColor: 'rgba(201, 155, 106, 0.15)',
    borderWidth: 1,
    borderColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  roleText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  contentSection: {
    padding: spacing.md,
  },
  sectionTitle: {
    color: colors.cream,
    fontSize: 15,
    fontWeight: 'bold',
    marginVertical: spacing.md,
    letterSpacing: 0.2,
  },
  statsOverviewRow: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    ...shadows.sm,
  },
  statBox: {
    width: 90,
    height: 90,
  },
  metricsBox: {
    flex: 1,
    justifyContent: 'center',
    gap: 8,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricLabel: {
    color: colors.softText,
    fontSize: 12,
    marginLeft: 8,
  },
  metricVal: {
    color: colors.cream,
    fontWeight: 'bold',
  },
  goalsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewAllText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyStateText: {
    color: colors.softText,
    fontSize: 12,
    textAlign: 'center',
    marginTop: spacing.md,
    lineHeight: 18,
  },
  // Manager Metrics Grid
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  gridCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  gridNum: {
    color: colors.cream,
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  gridLabel: {
    color: colors.softText,
    fontSize: 11,
    textAlign: 'center',
  },
  // Manager Review Cards
  reviewCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  empName: {
    color: colors.cream,
    fontSize: 14,
    fontWeight: 'bold',
  },
  empDept: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: 'bold',
  },
  reviewTitle: {
    color: colors.cream,
    fontSize: 14,
    fontWeight: '600',
  },
  reviewSub: {
    color: colors.softText,
    fontSize: 12,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  reviewActions: {
    flexDirection: 'row',
    gap: 8,
  },
  btnAction: {
    flex: 1,
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnApprove: {
    backgroundColor: colors.success,
  },
  btnRework: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  btnActionText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  // Admin Escalation Cards
  escCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  escHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  escBadge: {
    backgroundColor: colors.dangerBg,
    borderColor: colors.danger,
    borderWidth: 1,
    color: colors.cream,
    fontSize: 9,
    fontWeight: 'bold',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  escDays: {
    color: colors.danger,
    fontSize: 11,
    fontWeight: 'bold',
  },
  escTitle: {
    color: colors.cream,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  escReason: {
    color: colors.softText,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  escActions: {
    flexDirection: 'row',
  },
  escButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: colors.border,
    borderWidth: 1,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 6,
  },
  escButtonText: {
    color: colors.cream,
    fontSize: 11,
    fontWeight: 'bold',
  },
});
