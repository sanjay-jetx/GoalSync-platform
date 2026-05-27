import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator, 
  Image, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, shadows } from '../theme/colors';
import { useAuthStore } from '../store/authStore';
import EnterpriseInput from '../components/EnterpriseInput';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ssoLoading, setSsoLoading] = useState(false);
  
  const { login, switchRole, isLoading, error, clearError } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) return;
    try {
      await login(email, password);
    } catch (e) {
      // Error is stored globally
    }
  };

  const handleSsoLogin = () => {
    setSsoLoading(true);
    clearError();
    // Simulate Entra ID OAuth Redirect Delay
    setTimeout(() => {
      setSsoLoading(false);
      switchRole('employee'); // Log in as employee via SSO
    }, 1800);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        {/* Decorative Background Blur Elements */}
        <View style={styles.topOrb} />
        
        {/* Brand Logo Header */}
        <View style={styles.logoSection}>
          <View style={styles.logoIcon}>
            <Ionicons name="sync" size={38} color={colors.primary} />
          </View>
          <Text style={styles.appName}>GoalSync</Text>
          <Text style={styles.appSub}>ENTERPRISE PORTAL</Text>
        </View>

        {/* Login Credentials Box */}
        <View style={styles.formContainer}>
          <Text style={styles.welcomeText}>Welcome back</Text>
          <Text style={styles.welcomeSub}>Sign in to manage goals and SLA trackings</Text>
          
          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <EnterpriseInput
            label="CORPORATE EMAIL"
            placeholder="e.g. employee@test.com"
            value={email}
            onChangeText={(txt) => { setEmail(txt); clearError(); }}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <EnterpriseInput
            label="PASSWORD"
            placeholder="••••••••"
            value={password}
            onChangeText={(txt) => { setPassword(txt); clearError(); }}
            secureTextEntry
            autoCapitalize="none"
          />

          <TouchableOpacity 
            style={[styles.primaryButton, (!email || !password) && styles.disabledButton]}
            onPress={handleLogin}
            disabled={isLoading || !email || !password}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.background} size="small" />
            ) : (
              <Text style={styles.primaryButtonText}>Sign In</Text>
            )}
          </TouchableOpacity>
          
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR SECURE SSO</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Microsoft Entra ID SSO Button */}
          <TouchableOpacity 
            style={styles.ssoButton} 
            onPress={handleSsoLogin}
            disabled={ssoLoading}
          >
            {ssoLoading ? (
              <ActivityIndicator color={colors.cream} size="small" />
            ) : (
              <>
                <Ionicons name="logo-microsoft" size={18} color="#00a4ef" style={styles.ssoLogo} />
                <Text style={styles.ssoButtonText}>Microsoft Entra ID SSO</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Demo Credentials Quick-Taps */}
        <View style={styles.quickTapsContainer}>
          <Text style={styles.quickTapTitle}>Demo Login Taps (Password: 1234)</Text>
          <View style={styles.demoButtonsRow}>
            <TouchableOpacity style={styles.demoTap} onPress={() => { setEmail('employee@test.com'); setPassword('1234'); }}>
              <Text style={styles.demoTapText}>Employee</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.demoTap} onPress={() => { setEmail('manager@test.com'); setPassword('1234'); }}>
              <Text style={styles.demoTapText}>Manager</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.demoTap} onPress={() => { setEmail('admin@test.com'); setPassword('1234'); }}>
              <Text style={styles.demoTapText}>HR Admin</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  topOrb: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(201, 155, 106, 0.05)',
    filter: 'blur(50px)' as any, // Blur filter falls back gracefully if unsupported
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoIcon: {
    width: 68,
    height: 68,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
    ...shadows.md,
  },
  appName: {
    color: colors.cream,
    fontSize: 28,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  appSub: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 4,
    marginTop: 4,
  },
  formContainer: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadows.lg,
  },
  welcomeText: {
    color: colors.cream,
    fontSize: 18,
    fontWeight: 'bold',
  },
  welcomeSub: {
    color: colors.softText,
    fontSize: 12,
    marginBottom: spacing.md,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerBg,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 8,
    padding: 10,
    marginBottom: spacing.md,
  },
  errorText: {
    color: colors.cream,
    fontSize: 12,
    marginLeft: 8,
    fontWeight: '500',
    flex: 1,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    ...shadows.sm,
  },
  disabledButton: {
    opacity: 0.5,
  },
  primaryButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    color: colors.softText,
    fontSize: 9,
    fontWeight: 'bold',
    marginHorizontal: 12,
    letterSpacing: 1,
  },
  ssoButton: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ssoLogo: {
    marginRight: 10,
  },
  ssoButtonText: {
    color: colors.cream,
    fontSize: 13,
    fontWeight: '600',
  },
  quickTapsContainer: {
    marginTop: spacing.xl,
    alignItems: 'center',
  },
  quickTapTitle: {
    color: colors.softText,
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  demoButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  demoTap: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  demoTapText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
});
