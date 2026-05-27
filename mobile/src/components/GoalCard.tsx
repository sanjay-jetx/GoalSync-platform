import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, spacing, shadows } from '../theme/colors';
import StatusBadge from './StatusBadge';
import { ProgressBar } from './ProgressIndicator';

interface Goal {
  id: string;
  thrustArea: string;
  goalTitle: string;
  goalDescription: string;
  uomType: string;
  target: number;
  achievement: number;
  weightage: number;
  status: string;
  progressScore: number;
  deadline?: string | null;
}

interface GoalCardProps {
  goal: Goal;
  onPress?: () => void;
}

export default function GoalCard({ goal, onPress }: GoalCardProps) {
  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress} 
      activeOpacity={onPress ? 0.8 : 1}
    >
      <View style={styles.cardHeader}>
        <View style={styles.thrustContainer}>
          <Text style={styles.thrustLabel}>{goal.thrustArea.toUpperCase()}</Text>
        </View>
        <StatusBadge status={goal.status} />
      </View>
      
      <Text style={styles.title} numberOfLines={1}>{goal.goalTitle}</Text>
      <Text style={styles.description} numberOfLines={2}>{goal.goalDescription}</Text>
      
      <View style={styles.divider} />
      
      <ProgressBar 
        progress={goal.progressScore} 
        weight={goal.weightage}
      />
      
      <View style={styles.footer}>
        <Text style={styles.footerLabel}>UOM: <Text style={styles.footerValue}>{goal.uomType}</Text></Text>
        {goal.deadline ? (
          <Text style={styles.footerLabel}>Due: <Text style={styles.footerValue}>{goal.deadline}</Text></Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  thrustContainer: {
    backgroundColor: 'rgba(201, 155, 106, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(201, 155, 106, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  thrustLabel: {
    color: colors.primary,
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 0.8,
  },
  title: {
    color: colors.cream,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  description: {
    color: colors.softText,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  footerLabel: {
    fontSize: 11,
    color: colors.softText,
  },
  footerValue: {
    fontWeight: '600',
    color: colors.cream,
  },
});
