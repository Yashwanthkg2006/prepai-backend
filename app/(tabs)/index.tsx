import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { getHistory, getProfile } from '../../api';

export default function HomeScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [recentHistory, setRecentHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const pulseAnim = new Animated.Value(1);

  const displayScore = profile?.avg_score?.toFixed(1) || '78';

  useEffect(() => {
    // Pulse animation for Start button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    ).start();

    const loadData = async () => {
      try {
        const p = await getProfile();
        setProfile(p);
        const h = await getHistory();
        setRecentHistory(Array.isArray(h) ? h.slice(0, 3) : []);
      } catch (e) {
        console.log(e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <LinearGradient colors={['#0a0a1f', '#1a1a35', '#2a1a55']} style={styles.gradient}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>🎯 PrepAI</Text>
          <Text style={styles.welcome}>
            Welcome back, {profile?.username || profile?.name || 'Yashwanth'}! 👋
          </Text>
        </View>

        {/* Premium Score Card */}
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>OVERALL SCORE</Text>
          <Text style={styles.scoreBig}>{displayScore}</Text>
          <Text style={styles.scoreSub}>You're doing excellent. Keep going!</Text>
        </View>

        {/* Categories */}
        <Text style={styles.sectionTitle}>INTERVIEW CATEGORIES</Text>
        <View style={styles.grid}>
          {[
            { icon: '💻', name: 'Technical', count: '240 questions' },
            { icon: '🤝', name: 'HR Round', count: '180 questions' },
            { icon: '🧠', name: 'Behavioral', count: '120 questions' },
            { icon: '💼', name: 'System Design', count: '90 questions' },
          ].map((cat, i) => (
            <TouchableOpacity key={i} style={styles.catCard} onPress={() => router.push('/setup')}>
              <Text style={styles.catIcon}>{cat.icon}</Text>
              <Text style={styles.catName}>{cat.name}</Text>
              <Text style={styles.catCount}>{cat.count}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Start Interview Button with Pulse */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <TouchableOpacity style={styles.startBtn} onPress={() => router.push('/setup')}>
            <Text style={styles.startBtnText}>🚀 START NEW INTERVIEW</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Quick Links */}
        <View style={styles.quickLinks}>
          <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/register')}>
            <Text style={styles.quickText}>📝 Register</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/history')}>
            <Text style={styles.quickText}>📜 History</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Sessions */}
        <Text style={styles.sectionTitle}>RECENT SESSIONS</Text>
        {recentHistory.length > 0 ? (
          recentHistory.map((item, i) => (
            <View key={i} style={styles.recentCard}>
              <Text style={styles.recentRole}>{item.job_role || 'Session'}</Text>
              <Text style={styles.recentScore}>Score: {item.final_score || item.score || '—'} / 10</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noData}>No sessions yet. Start your first interview!</Text>
        )}
      </LinearGradient>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1, padding: 20, paddingTop: 60 },
  header: { alignItems: 'center', marginBottom: 40 },
  logo: { fontSize: 38, fontWeight: 'bold', color: '#ffffff' },
  welcome: { fontSize: 18, color: '#a0a0ff', textAlign: 'center', marginTop: 8 },

  scoreCard: {
    backgroundColor: 'rgba(108,99,255,0.18)',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#6c63ff',
    marginBottom: 32,
  },
  scoreLabel: { color: '#b0b0ff', fontSize: 13, letterSpacing: 2 },
  scoreBig: { fontSize: 82, fontWeight: 'bold', color: '#ffffff' },
  scoreSub: { color: '#c0c0ff', fontSize: 16, textAlign: 'center' },

  sectionTitle: { 
    color: '#8888bb', 
    fontSize: 13, 
    fontWeight: '700', 
    marginBottom: 14, 
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  catCard: {
    width: '47%',
    backgroundColor: '#16161f',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a3a',
  },
  catIcon: { fontSize: 36, marginBottom: 10 },
  catName: { color: '#ffffff', fontWeight: 'bold', fontSize: 15 },
  catCount: { color: '#7777aa', fontSize: 12 },

  startBtn: {
    backgroundColor: '#6c63ff',
    padding: 18,
    borderRadius: 18,
    alignItems: 'center',
    marginBottom: 24,
  },
  startBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },

  quickLinks: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  quickBtn: {
    flex: 1,
    backgroundColor: '#16161f',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a3a',
  },
  quickText: { color: '#a0a0ff', fontSize: 14, fontWeight: '600' },

  recentCard: {
    backgroundColor: '#16161f',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
  },
  recentRole: { color: '#ffffff', fontWeight: '600' },
  recentScore: { color: '#00d4aa', marginTop: 4 },

  noData: { color: '#7070a0', textAlign: 'center', marginTop: 20 },
});