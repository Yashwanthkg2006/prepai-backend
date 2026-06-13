import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { googleLogin, loginUser } from '../../api';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPass, setShowPass] = useState(false);
  const router = useRouter();

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: 'YOUR_WEB_CLIENT_ID',
      offlineAccess: false,
    });
  }, []);

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Please fill all fields!');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const data = await loginUser(username, password);
      if (data.access) {
        setSuccess('✅ Login Success! Welcome ' + (data.username || username));
        setTimeout(() => {
          router.push('/setup');
        }, 1200);
      } else {
        setError(data.detail || data.error || 'Login failed!');
      }
    } catch (e) {
      setError('❌ Cannot connect! Is Django running?');
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.idToken;

      if (!idToken) {
        throw new Error('Google authentication failed.');
      }

      const data = await googleLogin(idToken);
      if (data.access) {
        setSuccess('✅ Logged in with Google!');
        setTimeout(() => {
          router.push('/setup');
        }, 1200);
      } else {
        setError(data.detail || data.error || 'Google login failed.');
      }
    } catch (e: any) {
      if (e.code === statusCodes.SIGN_IN_CANCELLED) {
        setError('Google login cancelled.');
      } else {
        setError(e?.message || 'Google sign-in failed.');
      }
    }

    setLoading(false);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.center}>
        <View style={styles.logoBox}>
          <Text style={styles.logoEmoji}>🎯</Text>
        </View>
        <Text style={styles.title}>Welcome Back!</Text>
        <Text style={styles.subtitle}>
          Login to continue your prep
        </Text>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        ) : null}

        {success ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>{success}</Text>
          </View>
        ) : null}

        <View style={styles.inputBox}>
          <Text style={styles.inputLabel}>👤 Username</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter username"
            placeholderTextColor="#7070a0"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputBox}>
          <Text style={styles.inputLabel}>🔒 Password</Text>
          <View style={styles.passRow}>
            <TextInput
              style={styles.passInput}
              placeholder="Enter password"
              placeholderTextColor="#7070a0"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPass}
            />
            <TouchableOpacity
              onPress={() => setShowPass(!showPass)}
            >
              <Text style={styles.showBtn}>
                {showPass ? '🙈' : '👁️'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.loginBtn}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginBtnText}>
              Login →
            </Text>
          )}
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.orText}>OR</Text>
          <View style={styles.line} />
        </View>

        <TouchableOpacity
          style={styles.googleBtn}
          onPress={handleGoogleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.googleBtnText}>
              🌐 Continue with Google
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.registerText}>
          Don't have account?{' '}
          <Text style={styles.registerLink}>
            Register Now
          </Text>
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
    padding: 24,
    paddingTop: 60,
  },
  logoBox: {
    width: 70,
    height: 70,
    backgroundColor: '#6c63ff',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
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
    color: '#7070a0',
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
  successBox: {
    width: '100%',
    backgroundColor: 'rgba(0,212,170,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(0,212,170,0.3)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  successText: {
    color: '#00d4aa',
    fontSize: 13,
    fontWeight: '600',
  },
  inputBox: {
    width: '100%',
    marginBottom: 16,
  },
  inputLabel: {
    color: '#7070a0',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#16161f',
    borderWidth: 1,
    borderColor: '#2a2a3a',
    borderRadius: 12,
    padding: 14,
    color: '#ffffff',
    fontSize: 15,
  },
  passRow: {
    flexDirection: 'row',
    backgroundColor: '#16161f',
    borderWidth: 1,
    borderColor: '#2a2a3a',
    borderRadius: 12,
    alignItems: 'center',
    paddingRight: 14,
  },
  passInput: {
    flex: 1,
    padding: 14,
    color: '#ffffff',
    fontSize: 15,
  },
  showBtn: { fontSize: 18 },
  loginBtn: {
    width: '100%',
    backgroundColor: '#6c63ff',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
    elevation: 10,
  },
  loginBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: 20,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#2a2a3a',
  },
  orText: {
    color: '#7070a0',
    marginHorizontal: 10,
    fontSize: 12,
  },
  googleBtn: {
    width: '100%',
    backgroundColor: '#16161f',
    borderWidth: 1,
    borderColor: '#2a2a3a',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 24,
  },
  googleBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  registerText: {
    color: '#7070a0',
    fontSize: 14,
  },
  registerLink: {
    color: '#6c63ff',
    fontWeight: 'bold',
  },
});