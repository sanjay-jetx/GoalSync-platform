import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Modal, 
  ScrollView, 
  ActivityIndicator,
  Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, shadows } from '../theme/colors';
import { useAuthStore } from '../store/authStore';
import { api } from '../services/api';
import GoalCard from '../components/GoalCard';
import EnterpriseInput from '../components/EnterpriseInput';

export default function GoalsScreen() {
  const { user } = useAuthStore();
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modals visibility
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<any>(null);

  // New Goal Form State
  const [thrustArea, setThrustArea] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDescription, setGoalDescription] = useState('');
  const [uomType, setUomType] = useState('numeric'); // numeric | percentage | timeline | zero-based
  const [target, setTarget] = useState('');
  const [weightage, setWeightage] = useState('');
  const [deadline, setDeadline] = useState('');

  // Checkin Form State
  const [selectedQuarter, setSelectedQuarter] = useState('Q1');
  const [actualAchievement, setActualAchievement] = useState('');
  const [progressStatus, setProgressStatus] = useState('on-track');

  const fetchGoals = async () => {
    if (!user) return;
    try {
      const data = await api.getGoals(user.id);
      setGoals(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, [user]);

  const handleAddGoal = async () => {
    if (!thrustArea || !goalTitle || !goalDescription || !target || !weightage) {
      Alert.alert('Missing Fields', 'Please complete all required fields.');
      return;
    }

    const weightNum = parseFloat(weightage);
    if (weightNum < 10) {
      Alert.alert('Validation Error', 'Minimum weightage per goal is 10%.');
      return;
    }

    const totalCurrentWeight = goals.reduce((s, g) => s + g.weightage, 0);
    if (totalCurrentWeight + weightNum > 100) {
      Alert.alert('Validation Error', `Total weightage cannot exceed 100%. (Current: ${totalCurrentWeight}%)`);
      return;
    }

    try {
      setLoading(true);
      await api.createGoal({
        thrustArea,
        goalTitle,
        goalDescription,
        uomType,
        target: parseFloat(target),
        weightage: weightNum,
        deadline: deadline || '2024-12-31',
        higherIsBetter: true,
      }, user!.id);
      
      setAddModalVisible(false);
      // Reset form
      setThrustArea('');
      setGoalTitle('');
      setGoalDescription('');
      setTarget('');
      setWeightage('');
      setDeadline('');
      
      fetchGoals();
      Alert.alert('Success', 'Goal added successfully as Draft.');
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Could not create goal');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitGoalSheet = async () => {
    const totalWeight = goals.reduce((s, g) => s + g.weightage, 0);
    if (Math.abs(totalWeight - 100) > 0.01) {
      Alert.alert('Validation Error', `Total weightage must equal exactly 100%. Currently: ${totalWeight}%`);
      return;
    }

    try {
      setLoading(true);
      await api.submitAllGoals();
      fetchGoals();
      Alert.alert('Success', 'Goal sheet submitted to manager review successfully.');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePerformCheckin = async () => {
    if (!actualAchievement) {
      Alert.alert('Input Required', 'Please enter your actual achievement score.');
      return;
    }

    try {
      setLoading(true);
      const achievementNum = parseFloat(actualAchievement);
      const updated = await api.performCheckin(
        selectedGoal.id,
        selectedQuarter,
        achievementNum,
        progressStatus
      );
      
      setDetailModalVisible(false);
      setActualAchievement('');
      fetchGoals();
      Alert.alert('Check-in Complete', `Progress recalculated to ${updated.progressScore}%`);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const renderGoalItem = ({ item }: { item: any }) => (
    <GoalCard 
      goal={item} 
      onPress={() => {
        setSelectedGoal(item);
        setDetailModalVisible(true);
      }}
    />
  );

  const renderAddGoalModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={addModalVisible}
      onRequestClose={() => setAddModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add New Objective</Text>
            <TouchableOpacity onPress={() => setAddModalVisible(false)}>
              <Ionicons name="close" size={24} color={colors.cream} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalScroll}>
            <EnterpriseInput
              label="THRUST AREA"
              placeholder="e.g. Technical Excellence"
              value={thrustArea}
              onChangeText={setThrustArea}
            />

            <EnterpriseInput
              label="GOAL TITLE"
              placeholder="e.g. Optimize SQL Databases"
              value={goalTitle}
              onChangeText={setGoalTitle}
            />

            <EnterpriseInput
              label="DESCRIPTION"
              placeholder="Detailed explanation of the target..."
              value={goalDescription}
              onChangeText={setGoalDescription}
              multiline
              numberOfLines={3}
            />

            <Text style={styles.fieldLabel}>UNIT OF MEASURE (UOM)</Text>
            <View style={styles.uomSelectorRow}>
              {['numeric', 'percentage', 'timeline', 'zero-based'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.uomChip, uomType === type && styles.uomChipActive]}
                  onPress={() => setUomType(type)}
                >
                  <Text style={[styles.uomChipText, uomType === type && styles.uomChipTextActive]}>
                    {type.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.formRow}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <EnterpriseInput
                  label="TARGET VALUE"
                  placeholder="e.g. 90"
                  value={target}
                  onChangeText={setTarget}
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <EnterpriseInput
                  label="WEIGHTAGE (%)"
                  placeholder="Min 10"
                  value={weightage}
                  onChangeText={setWeightage}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <EnterpriseInput
              label="DEADLINE DATE"
              placeholder="YYYY-MM-DD"
              value={deadline}
              onChangeText={setDeadline}
            />

            <TouchableOpacity style={styles.btnSave} onPress={handleAddGoal}>
              <Text style={styles.btnSaveText}>Save Goal Sheet</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderDetailModal = () => {
    if (!selectedGoal) return null;
    const isLockedOrApproved = selectedGoal.status === 'locked' || selectedGoal.status === 'approved';

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={detailModalVisible}
        onRequestClose={() => setDetailModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Goal Detail</Text>
              <TouchableOpacity onPress={() => setDetailModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.cream} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalScroll}>
              <Text style={styles.detailThrust}>{selectedGoal.thrustArea.toUpperCase()}</Text>
              <Text style={styles.detailTitle}>{selectedGoal.goalTitle}</Text>
              <Text style={styles.detailDesc}>{selectedGoal.goalDescription}</Text>

              <View style={styles.detailDivider} />

              <View style={styles.detailRow}>
                <Text style={styles.detailInfoLabel}>Weightage: <Text style={styles.detailInfoVal}>{selectedGoal.weightage}%</Text></Text>
                <Text style={styles.detailInfoLabel}>Target: <Text style={styles.detailInfoVal}>{selectedGoal.target} ({selectedGoal.uomType})</Text></Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailInfoLabel}>Current Achievement: <Text style={styles.detailInfoVal}>{selectedGoal.achievement}</Text></Text>
                <Text style={styles.detailInfoLabel}>Progress Score: <Text style={styles.detailInfoVal}>{selectedGoal.progressScore}%</Text></Text>
              </View>

              {/* 📊 Quarterly Check-in Panel (Only unlocked/approved goals) */}
              {isLockedOrApproved && user?.role === 'employee' ? (
                <View style={styles.checkinSection}>
                  <Text style={styles.checkinSectionTitle}>📅 Log Performance Check-in</Text>
                  
                  <Text style={styles.fieldLabel}>SELECT QUARTER</Text>
                  <View style={styles.quarterRow}>
                    {['Q1', 'Q2', 'Q3', 'Q4'].map((q) => (
                      <TouchableOpacity
                        key={q}
                        style={[styles.quarterBtn, selectedQuarter === q && styles.quarterBtnActive]}
                        onPress={() => setSelectedQuarter(q)}
                      >
                        <Text style={[styles.quarterBtnText, selectedQuarter === q && styles.quarterBtnTextActive]}>
                          {q}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <EnterpriseInput
                    label={`ACTUAL ACHIEVEMENT (${selectedGoal.uomType})`}
                    placeholder="Enter current performance value"
                    value={actualAchievement}
                    onChangeText={setActualAchievement}
                    keyboardType="numeric"
                  />

                  <Text style={styles.fieldLabel}>PROGRESS STATUS</Text>
                  <View style={styles.uomSelectorRow}>
                    {['on-track', 'completed', 'at-risk'].map((s) => (
                      <TouchableOpacity
                        key={s}
                        style={[styles.uomChip, progressStatus === s && styles.statusChipActive]}
                        onPress={() => setProgressStatus(s)}
                      >
                        <Text style={[styles.uomChipText, progressStatus === s && styles.uomChipTextActive]}>
                          {s.toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <TouchableOpacity style={styles.btnCheckin} onPress={handlePerformCheckin}>
                    <Text style={styles.btnCheckinText}>Submit Quarterly Check-in</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  const totalWeight = goals.reduce((s, g) => s + g.weightage, 0);

  if (loading && goals.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Weightage Limit Bar */}
      {user?.role === 'employee' && (
        <View style={styles.limitBar}>
          <View style={styles.limitHeader}>
            <Text style={styles.limitLabel}>Goal Sheet Weightage Limit</Text>
            <Text style={[styles.limitValue, totalWeight === 100 ? styles.limitComplete : null]}>
              {totalWeight}/100%
            </Text>
          </View>
          <View style={styles.limitTrack}>
            <View style={[styles.limitFill, { width: `${Math.min(totalWeight, 100)}%`, backgroundColor: totalWeight === 100 ? colors.success : colors.primary }]} />
          </View>
        </View>
      )}

      {/* Goals List */}
      <FlatList
        data={goals}
        renderItem={renderGoalItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshing={refreshing}
        onRefresh={() => { setRefreshing(true); fetchGoals(); }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="folder-open-outline" size={48} color={colors.muted} />
            <Text style={styles.emptyText}>No goals linked to this employee profile.</Text>
          </View>
        }
      />

      {/* Floating Buttons for Employees */}
      {user?.role === 'employee' && (
        <View style={styles.fabContainer}>
          {totalWeight === 100 && goals.some(g => g.status === 'draft') ? (
            <TouchableOpacity style={styles.submitFAB} onPress={handleSubmitGoalSheet}>
              <Ionicons name="cloud-upload" size={18} color={colors.background} />
              <Text style={styles.submitFABText}>Submit Sheet</Text>
            </TouchableOpacity>
          ) : null}

          {totalWeight < 100 ? (
            <TouchableOpacity style={styles.addFAB} onPress={() => setAddModalVisible(true)}>
              <Ionicons name="add" size={24} color={colors.background} />
            </TouchableOpacity>
          ) : null}
        </View>
      )}

      {renderAddGoalModal()}
      {renderDetailModal()}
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
  limitBar: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    padding: spacing.md,
  },
  limitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  limitLabel: {
    color: colors.softText,
    fontSize: 12,
    fontWeight: '600',
  },
  limitValue: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 12,
  },
  limitComplete: {
    color: colors.success,
  },
  limitTrack: {
    height: 6,
    backgroundColor: '#2A1C12',
    borderRadius: 3,
    overflow: 'hidden',
  },
  limitFill: {
    height: '100%',
    borderRadius: 3,
  },
  listContainer: {
    padding: spacing.md,
    paddingBottom: 100, // Safe padding for FABs
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    color: colors.softText,
    fontSize: 13,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  // FAB Styling
  fabContainer: {
    position: 'absolute',
    bottom: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addFAB: {
    backgroundColor: colors.primary,
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  submitFAB: {
    backgroundColor: colors.success,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 6,
    height: 52,
    ...shadows.md,
  },
  submitFABText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: 'bold',
  },
  // Modal Overlays
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalTitle: {
    color: colors.cream,
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalScroll: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  fieldLabel: {
    color: colors.cream,
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  uomSelectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.md,
  },
  uomChip: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  uomChipActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(201, 155, 106, 0.08)',
  },
  statusChipActive: {
    borderColor: colors.success,
    backgroundColor: colors.successBg,
  },
  uomChipText: {
    color: colors.softText,
    fontSize: 10,
    fontWeight: 'bold',
  },
  uomChipTextActive: {
    color: colors.cream,
  },
  formRow: {
    flexDirection: 'row',
  },
  btnSave: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  btnSaveText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: 'bold',
  },
  // Detail Modal Specifics
  detailThrust: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 4,
  },
  detailTitle: {
    color: colors.cream,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  detailDesc: {
    color: colors.softText,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  detailDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  detailInfoLabel: {
    fontSize: 12,
    color: colors.softText,
  },
  detailInfoVal: {
    fontWeight: 'bold',
    color: colors.cream,
  },
  // Check-in Form Specifics
  checkinSection: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  checkinSectionTitle: {
    color: colors.cream,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: spacing.md,
  },
  quarterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.md,
  },
  quarterBtn: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  quarterBtnActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(201, 155, 106, 0.08)',
  },
  quarterBtnText: {
    color: colors.softText,
    fontSize: 12,
    fontWeight: 'bold',
  },
  quarterBtnTextActive: {
    color: colors.cream,
  },
  btnCheckin: {
    backgroundColor: colors.success,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  btnCheckinText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: 'bold',
  },
});
