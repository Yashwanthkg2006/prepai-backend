import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const getGrade = (score: number) => {
  if (score >= 9) return { grade: 'A+', color: '#00d4aa' };
  if (score >= 8) return { grade: 'A', color: '#00d4aa' };
  if (score >= 7) return { grade: 'B+', color: '#6c63ff' };
  if (score >= 6) return { grade: 'B', color: '#6c63ff' };
  return { grade: 'C', color: '#ffb347' };
};

const parseQuestions = (rawValue: string) => {
  if (!rawValue) return [];
  try {
    const parsed = JSON.parse(rawValue);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default function ReportScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const finalScoreParam = String(params.final_score || '');
  const rawQuestions = String(params.questions || '[]');

  const questions = parseQuestions(rawQuestions);

  const questionScores = questions
    .map((item: any) => {
      if (typeof item === 'number') return item;
      if (typeof item === 'string') return parseFloat(item) || 0;
      if (item && typeof item === 'object') {
        return typeof item.score === 'number' 
          ? item.score 
          : parseFloat(String(item.score || item.value || '')) || 0;
      }
      return 0;
    })
    .filter(score => !Number.isNaN(score));

  const displayScores = questionScores.length ? questionScores : [8.5, 6.2, 8.2, 9.0, 7.5];
  const averageScore = questionScores.length
    ? questionScores.reduce((sum, value) => sum + value, 0) / questionScores.length
    : parseFloat(finalScoreParam) || 7.5;

  const overallScore = parseFloat(finalScoreParam) || averageScore;
  const { grade, color } = getGrade(overallScore);
  const totalQuestions = questionScores.length || displayScores.length;
  const goodAnswers = questionScores.filter(score => score >= 7).length;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.inner}>

        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.trophy}>🏆</Text>
          <Text style={[styles.grade, { color }]}>{grade}</Text>
          <Text style={styles.heroSub}>Final Score Summary</Text>
          <Text style={styles.avgScore}>{overallScore.toFixed(1)} / 10</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: '#00d4aa' }]}>{overallScore.toFixed(1)}</Text>
            <Text style={styles.statKey}>Final Score</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: '#6c63ff' }]}>{totalQuestions}</Text>
            <Text style={styles.statKey}>Questions</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: '#ffb347' }]}>{goodAnswers}</Text>
            <Text style={styles.statKey}>Good Answers</Text>
          </View>
        </View>

        {/* Score Per Question Bar Chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📊 Score Per Question</Text>
          <View style={styles.barChart}>
            {displayScores.map((score, i) => (
              <View key={i} style={styles.barCol}>
                <Text style={styles.barScore}>{score.toFixed(1)}</Text>
                <View style={styles.barBg}>
                  <View style={[
                    styles.barFill,
                    {
                      height: `${Math.min(score * 10, 100)}%`,
                      backgroundColor: score >= 8 ? '#00d4aa' : score >= 6 ? '#6c63ff' : '#ff6b9d'
                    }
                  ]} />
                </View>
                <Text style={styles.barLabel}>Q{i + 1}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Buttons - FIXED: Wrapped in View */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity 
            style={styles.retryBtn}
            onPress={() => router.push('/')}
          >
            <Text style={styles.retryBtnText}>🏠 Back to Home</Text>
          </TouchableOpacity>

          <TouchableOpacity
    style={styles.shareBtn}
    onPress={() => console.log("Share Button Pressed")}
>
    <Text style={styles.shareBtnText}>Share Result</Text>
</TouchableOpacity>
        </View>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  inner: { padding: 20, paddingTop: 50, paddingBottom: 40 },
  hero: {
    backgroundColor: '#16161f',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.3)',
  },
  trophy: { fontSize: 48, marginBottom: 8 },
  grade: { fontSize: 52, fontWeight: 'bold', marginBottom: 4 },
  heroSub: { color: '#7070a0', fontSize: 13, marginBottom: 8 },
  avgScore: { color: '#ffffff', fontSize: 18, fontWeight: 'bold' },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statBox: {
    flex: 1,
    backgroundColor: '#16161f',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a3a',
  },
  statVal: { fontSize: 18, fontWeight: 'bold' },
  statKey: { fontSize: 9, color: '#7070a0', marginTop: 3 },
  card: {
    backgroundColor: '#16161f',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a3a',
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7070a0',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  barChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 8,
    minHeight: 140,
  },
  barCol: { alignItems: 'center', width: 28 },
  barScore: { color: '#ffffff', fontSize: 11, marginBottom: 6 },
  barBg: {
    width: 24,
    height: 110,
    backgroundColor: '#0f1021',
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: { width: '100%', borderRadius: 12 },
  barLabel: { marginTop: 6, color: '#7070a0', fontSize: 10 },
  buttonsContainer: { gap: 12, marginTop: 20 },
  retryBtn: {
    backgroundColor: '#6c63ff',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  retryBtnText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },
  shareBtn: {
    backgroundColor: '#16161f',
    borderWidth: 1,
    borderColor: '#6c63ff',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  shareBtnText: { color: '#6c63ff', fontSize: 15, fontWeight: '600' },
});