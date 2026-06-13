
import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function RegisterScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!username || !password || !email) {
      setError('Please fill all fields!');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/auth/register/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username,
            email,
            password,
            target_role: role
          })
        }
      );
      const data = await response.json();
      if (response.ok) {
        alert('Account created! Welcome ' + data.username);
      } else {
        setError(JSON.stringify(data));
      }
    } catch (e) {
      setError('Cannot connect to server!');
    }
    setLoading(false);
  };

  const roles = [
    // Tech
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'Mobile App Developer',
    'Data Scientist',
    'Data Analyst',
    'Machine Learning Engineer',
    'AI Engineer',
    'DevOps Engineer',
    'Cloud Engineer',
    'Cybersecurity Analyst',
    'UI/UX Designer',
    'Software Tester (QA)',
    'Blockchain Developer',
    'Game Developer',
    // Business
    'Product Manager',
    'Business Analyst',
    'Project Manager',
    'Marketing Manager',
    'HR Manager',
    'Sales Executive',
    'Finance Analyst',
    'Content Writer',
    'Digital Marketer',
    'Operations Manager',
    // Other
    'Doctor',
    'Teacher',
    'Civil Engineer',
    'Mechanical Engineer',
    'Electrical Engineer',
    'Architect',
    'Lawyer',
    'Accountant',
    'Bank Officer',
    'Government Officer',
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.center}>

        <View style={styles.logoBox}>
          <Text style={styles.logoEmoji}>🎯</Text>
        </View>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Start your interview prep journey
        </Text>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        ) : null}

        <View style={styles.inputBox}>
          <Text style={styles.inputLabel}>👤 Username</Text>
          <TextInput
            style={styles.input}
            placeholder="Choose a username"
            placeholderTextColor="#7070a0"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputBox}>
          <Text style={styles.inputLabel}>📧 Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor="#7070a0"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputBox}>
          <Text style={styles.inputLabel}>🔒 Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Create password"
            placeholderTextColor="#7070a0"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <View style={styles.inputBox}>
          <Text style={styles.inputLabel}>
            💼 Target Job Role
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.roleRow}>
              {roles.map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.roleBtn,
                    role === r && styles.roleBtnActive
                  ]}
                  onPress={() => setRole(r)}
                >
                  <Text style={[
                    styles.roleBtnText,
                    role === r && styles.roleBtnTextActive
                  ]}>
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        <TouchableOpacity
          style={styles.registerBtn}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.registerBtnText}>
              Create Account →
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.loginText}>
          Already have account?{' '}
          <Text style={styles.loginLink}>Sign In</Text>
        </Text>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  center: {
    alignItems: 'center',
    padding: 28,
    paddingTop: 60,
    width: '100%',
    maxWidth: 620,
    backgroundColor: '#09080d',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#1d1c2c',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.18,
    shadowRadius: 30,
    elevation: 12,
  },
  logoBox: {
    width: 70,
    height: 70,
    backgroundColor: '#6c63ff',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#6c63ff',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  logoEmoji: { fontSize: 35 },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#a8a5ff',
    marginBottom: 30,
  },
  errorBox: {
    width: '100%',
    backgroundColor: 'rgba(255,70,70,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,70,70,0.3)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 13,
  },
  inputBox: {
    width: '100%',
    marginBottom: 16,
  },
  inputLabel: {
    color: '#9f9bef',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#12111a',
    borderWidth: 1,
    borderColor: '#2c2b3f',
    borderRadius: 14,
    padding: 14,
    color: '#ffffff',
    fontSize: 15,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  roleBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2c2b3f',
    backgroundColor: '#12111a',
  },
  roleBtnActive: {
    borderColor: '#6c63ff',
    backgroundColor: 'rgba(108,99,255,0.16)',
  },
  roleBtnText: {
    color: '#b0b0dc',
    fontSize: 12,
    fontWeight: '600',
  },
  roleBtnTextActive: {
    color: '#6c63ff',
  },
  registerBtn: {
    width: '100%',
    backgroundColor: '#6c63ff',
    padding: 16,
    borderRadius: 18,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
    shadowColor: '#6c63ff',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 12,
  },
  registerBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginText: {
    color: '#9f9bef',
    fontSize: 14,
  },
  loginLink: {
    color: '#6c63ff',
    fontWeight: 'bold',
  },
});