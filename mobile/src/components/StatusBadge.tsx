import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const normStatus = status.toLowerCase();

  let label = status;
  let textColor = colors.softText;
  let bgColor = colors.surfaceElevated;

  if (normStatus === 'draft') {
    label = 'Draft';
    textColor = '#B8A888';
    bgColor = 'rgba(184, 168, 136, 0.15)';
  } else if (normStatus === 'submitted') {
    label = 'Submitted';
    textColor = colors.warning;
    bgColor = colors.warningBg;
  } else if (normStatus === 'approved') {
    label = 'Approved';
    textColor = colors.success;
    bgColor = colors.successBg;
  } else if (normStatus === 'rejected') {
    label = 'Rejected';
    textColor = colors.danger;
    bgColor = colors.dangerBg;
  } else if (normStatus === 'rework') {
    label = 'Rework';
    textColor = '#9B8AA8';
    bgColor = 'rgba(155, 138, 168, 0.15)';
  } else if (normStatus === 'locked') {
    label = 'Locked';
    textColor = colors.primary;
    bgColor = 'rgba(201, 155, 106, 0.15)';
  }

  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.2,
  },
});
