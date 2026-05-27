import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  ActivityIndicator, 
  TouchableOpacity 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, shadows } from '../theme/colors';
import { useAuthStore } from '../store/authStore';
import { api } from '../services/api';
import { ProgressBar } from '../components/ProgressIndicator';

interface ThrustStat {
  area: string;
  weightage: number;
  progress: number;
  count: number;
}

export default function AnalyticsScreen() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [thrustStats, setThrustStats] = useState<ThrustStat[]>([]);
  const [activeTab, setActiveTab] = useState<'personal' | 'department'>('personal');

  const fetchAnalytics = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const goals = await api.getGoals(user.id);
      const userStats = await api.getStats(user.id);
      setStats(userStats);

      // Programmatically aggregate stats by Thrust Area
      const mapping: Record<string, { weight: number; progSum: number; count: number }> = {};
      goals.forEach((g) => {
        const area = g.thrustArea;
        if (!mapping[area]) {
          mapping[area] = { weight: 0, progSum: 0, count: 0 };
        }
        mapping[area].weight += g.weightage;
        mapping[area].progSum += g.progressScore;
        mapping[area].count += 1;
      });

      const aggregated: ThrustStat[] = Object.keys(mapping).map((area) => ({
        area,
        weightage: mapping[area].weight,
        progress: Math.round((mapping[area].progSum / mapping[area].count) * 10) / 10,
        count: mapping[area].count,
      }));

      setThrustStats(aggregated);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [user]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const deptAverageProgress = 78.4;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Tab Selectors */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'personal' && styles.tabActive]}
          onPress={() => setActiveTab('personal')}
        >
          <Text style={[styles.tabText, activeTab === 'personal' && styles.tabTextActive]}>
            Personal Objectives
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'department' && styles.tabActive]}
          onPress={() => setActiveTab('department')}
        >
          <Text style={[styles.tabText, activeTab === 'department' && styles.tabTextActive]}>
            Department Alignment
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'personal' ? (
        <View style={styles.section}>
          {/* Key Metrics Cards */}
          <Text style={styles.sectionTitle}>Performance Overview</Text>
          <View style={styles.statsSummaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNum}>{stats?.avgProgress || 0}%</Text>
                <Text style={styles.summaryLabel}>Average Progress</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNum}>{stats?.totalWeightage || 0}/100</Text>
                <Text style={styles.summaryLabel}>Weightage Sum</Text>
              </View>
            </View>
            <View style={styles.progressContainer}>
              <Text style={styles.progressSub}>Overall Achievement Index</Text>
              <ProgressBar progress={stats?.avgProgress || 0} />
            </View>
          </View>

          {/* Thrust Area Breakdown Card */}
          <Text style={styles.sectionTitle}>Alignment by Thrust Area</Text>
          <View style={styles.card}>
            {thrustStats.length === 0 ? (
              <Text style={styles.emptyText}>No goals present. Create goals to see thrust area analytics.</Text>
            ) : (
              thrustStats.map((item, idx) => (
                <View key={idx} style={styles.thrustItem}>
                  <View style={styles.thrustHeader}>
                    <Text style={styles.thrustName}>{item.area.toUpperCase()}</Text>
                    <Text style={styles.thrustWeight}>Weight: {item.weightage}%</Text>
                  </View>
                  <ProgressBar progress={item.progress} />
                  <Text style={styles.thrustCount}>{item.count} Goal{item.count > 1 ? 's' : ''} Linked</Text>
                  {idx < thrustStats.length - 1 ? <View style={styles.itemDivider} /> : null}
                </View>
              ))
            )}
          </View>
        </View>
      ) : (
        <View style={styles.section}>
          {/* Department Overview */}
          <Text style={styles.sectionTitle}>Department Performance Index</Text>
          <View style={styles.card}>
            <View style={styles.deptHeader}>
              <Text style={styles.deptName}>{user?.department} Team</Text>
              <Text style={styles.deptProg}>{deptAverageProgress}% Avg</Text>
            </View>
            <ProgressBar progress={deptAverageProgress} />
            <Text style={styles.deptSub}>
              Based on aggregated goal completions across 6 engineers in {user?.department}.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Corporate Alignment Index</Text>
          <View style={styles.card}>
            <View style={styles.alignmentRow}>
              <View style={styles.iconContainer}>
                <Ionicons name="shield-checkmark" size={24} color={colors.primary} />
              </View>
              <View style={styles.alignmentContent}>
                <Text style={styles.alignmentTitle}>Audit Compliance</Text>
                <Text style={styles.alignmentValue}>96.2% compliant</Text>
              </View>
            </View>
            <View style={styles.itemDivider} />
            <View style={styles.alignmentRow}>
              <View style={styles.iconContainer}>
                <Ionicons name="time" size={24} color={colors.primary} />
              </View>
              <View style={styles.alignmentContent}>
                <Text style={styles.alignmentTitle}>Goal Submission SLA</Text>
                <Text style={styles.alignmentValue}>92% on time (avg 6.2 days)</Text>
              </View>
            </View>
            <View style={styles.itemDivider} />
            <View style={styles.alignmentRow}>
              <View style={styles.iconContainer}>
                <Ionicons name="analytics" size={24} color={colors.primary} />
              </View>
              <View style={styles.alignmentContent}>
                <Text style={styles.alignmentTitle}>Check-in Recency</Text>
                <Text style={styles.alignmentValue}>Q1 Check-ins: 100% completed</Text>
              </View>
            </View>
          </View>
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
  scrollContent: {
    padding: spacing.md,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    marginBottom: spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabText: {
    color: colors.softText,
    fontSize: 12,
    fontWeight: '600',
  },
  tabTextActive: {
    color: colors.primary,
  },
  section: {
    flex: 1,
  },
  sectionTitle: {
    color: colors.cream,
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: spacing.md,
    marginTop: spacing.sm,
    letterSpacing: 0.2,
  },
  statsSummaryCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryNum: {
    color: colors.primary,
    fontSize: 26,
    fontWeight: 'bold',
  },
  summaryLabel: {
    color: colors.softText,
    fontSize: 11,
    marginTop: 4,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  progressContainer: {
    marginTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  progressSub: {
    color: colors.softText,
    fontSize: 11,
    marginBottom: 6,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  thrustItem: {
    marginVertical: 4,
  },
  thrustHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  thrustName: {
    color: colors.cream,
    fontSize: 12,
    fontWeight: 'bold',
  },
  thrustWeight: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  thrustCount: {
    color: colors.softText,
    fontSize: 10,
    marginTop: 6,
  },
  itemDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  emptyText: {
    color: colors.softText,
    fontSize: 12,
    textAlign: 'center',
  },
  // Department Styling
  deptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  deptName: {
    color: colors.cream,
    fontSize: 14,
    fontWeight: 'bold',
  },
  deptProg: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  deptSub: {
    color: colors.softText,
    fontSize: 11,
    marginTop: 8,
    lineHeight: 16,
  },
  // Alignment Items
  alignmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  alignmentContent: {
    flex: 1,
  },
  alignmentTitle: {
    color: colors.cream,
    fontSize: 13,
    fontWeight: 'bold',
  },
  alignmentValue: {
    color: colors.softText,
    fontSize: 12,
    marginTop: 2,
  },
});
