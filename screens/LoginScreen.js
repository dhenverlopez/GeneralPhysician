import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import ActionButton from '../components/ActionButton';

// TODO: Import the OKIEDOC+ logo asset here when it is added to assets, then render it inside styles.brandMark.
export default function LoginScreen({ onLogin }) {
  const [identifier, setIdentifier] = useState('gp.reyes@hqclinic.ph');
  const [password, setPassword] = useState('doctor123');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async () => {
    setIsSubmitting(true);

    try {
      await onLogin(identifier.trim(), password);
    } catch (error) {
      Alert.alert('Login failed', error.message || 'Unable to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.brandMark}>
          <Text style={styles.brandMarkText}>OK+</Text>
        </View>

        <Text style={styles.logoName}>OKIEDOC+</Text>
        <Text style={styles.brand}>Healthcare Queue System</Text>
        <Text style={styles.title}>General Physician Dashboard</Text>
        <Text style={styles.subtitle}>Sign in to assess assigned patients and manage referrals.</Text>

        <View style={styles.formCard}>
          <Text style={styles.label}>Email or Doctor ID</Text>
          <TextInput
            value={identifier}
            onChangeText={setIdentifier}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="doctor@clinic.com"
            placeholderTextColor="#94a3b8"
            style={styles.input}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Enter password"
            placeholderTextColor="#94a3b8"
            style={styles.input}
          />

          <ActionButton
            title={isSubmitting ? 'Connecting...' : 'Login'}
            onPress={handleLogin}
            disabled={isSubmitting}
            style={styles.loginButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 22,
    backgroundColor: '#f5f7fb',
  },
  brandMark: {
    height: 70,
    width: 70,
    borderRadius: 24,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#1d4ed8',
    boxShadow: '0 14px 28px rgba(37, 99, 235, 0.22)',
  },
  brandMarkText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
  },
  logoName: {
    color: '#1d4ed8',
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0,
  },
  brand: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
    textTransform: 'uppercase',
    marginTop: 4,
  },
  title: {
    color: '#0f172a',
    fontSize: 30,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 8,
  },
  subtitle: {
    color: '#64748b',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e6edf5',
    padding: 18,
    boxShadow: '0 16px 34px rgba(15, 23, 42, 0.08)',
  },
  label: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  input: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    color: '#0f172a',
    fontSize: 15,
    marginBottom: 16,
  },
  loginButton: {
    marginTop: 4,
  },
});
