import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

interface ProgressIndicatorProps {
  progress: number; // 0 to 100
  title?: string;
  weight?: number;
}

export function ProgressBar({ progress, title, weight }: ProgressIndicatorProps) {
  const roundedProgress = Math.round(progress * 10) / 10;
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {title ? <Text style={styles.title}>{title}</Text> : null}
        <View style={styles.statsContainer}>
          {weight ? <Text style={styles.weight}>W: {weight}%</Text> : null}
          <Text style={styles.percentage}>{roundedProgress}%</Text>
        </View>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.min(progress, 100)}%` }]} />
      </View>
    </View>
  );
}

export function CircularProgress({ progress }: { progress: number }) {
  const roundedProgress = Math.round(progress * 10) / 10;
  
  // Custom double ring using nested views with absolute styling
  return (
    <View style={styles.ringOutline}>
      <View style={styles.ringInner}>
        <Text style={styles.ringText}>{roundedProgress}%</Text>
        <Text style={styles.ringSubtext}>Progress</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    color: colors.cream,
    fontSize: 13,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weight: {
    color: colors.softText,
    fontSize: 11,
    marginRight: 8,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  percentage: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: 'bold',
  },
  track: {
    height: 8,
    backgroundColor: '#2A1C12',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  // Circular Dial Styling
  ringOutline: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 4,
    borderColor: colors.muted,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  ringInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
  },
  ringText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: 'bold',
  },
  ringSubtext: {
    color: colors.softText,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
