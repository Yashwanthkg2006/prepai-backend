import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export default function FeedbackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const feedbackRaw = String(params.feedback || '');
  const score = parseFloat(String(params.score || '5'));
  const nextQuestion = String(params.next_question || '');
  const nextQuestionId = String(params.next_question_id || '');
  const sessionComplete = params.session_complete === 'true';
  const finalScore = String(params.final_score || '');
  const jobRole = String(params.job_role || '');
  const difficulty = String(params.difficulty || 'medium');
  const questionNumber = String(params.question_number || '1');
  const totalQuestions = String(params.total_questions || '5');
  const sessionId = String(params.session_id || '');
  const questionsRaw = String(params.questions || '[]');
  const questions = (() => {
    try {
      const parsed = JSON.parse(questionsRaw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();

  // Parse feedback sections
  const getSection = (label: string) => {
    const lines = feedbackRaw.split('\n');
    const line = lines.find(l => l.includes(label + ':'));
    return line ? line.split(':').slice(1).join(':').trim() : '';
  };

  const strengths = getSection('STRENGTHS') ||
    'Clear explanation given';
  const improvements = getSection('IMPROVEMENTS') ||
    'Add more detail';
  const ideal = getSection('IDEAL') ||
    'Provide a structured answer with examples';
  const confidence = getSection('CONFIDENCE') || 'medium';

  const grade = score >= 9 ? 'A+' : score >= 8 ? 'A'
    : score >= 7 ? 'B+' : score >= 6 ? 'B' : 'C';

  const ringColor = score >= 7 ? '#00d4aa'
    : score >= 5 ? '#ffb347' : '#ff6b9d';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.inner}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.aiIcon}>
            <Text style={styles.aiEmoji}>🤖</Text>
          </View>
          <View>
            <Text style={styles.title}>AI Feedback</Text>
            <Text style={styles.subtitle}>
              Detailed analysis of your answer
            </Text>
          </View>
        </View>

        {/* Score */}
        <View style={styles.scoreSection}>
          <View style={[styles.scoreRing,
            { borderColor: ringColor }]}>
            <Text style={[styles.scoreNum,
              { color: ringColor }]}>
              {score.toFixed(1)}
            </Text>
            <Text style={styles.scoreOf}>out of 10</Text>
          </View>
          <View style={styles.scoreInfo}>
            <Text style={styles.gradeText}>
              Grade: {grade}
            </Text>
            <Text style={styles.scoreLabel}>
              {score >= 7 ? 'Great Answer! 🎉'
                : score >= 5 ? 'Good Attempt 👍'
                : 'Keep Practicing 💪'}
            </Text>
            <View style={styles.confChip}>
              <Text style={styles.confText}>
                💪 {confidence.charAt(0).toUpperCase()
                  + confidence.slice(1)} Confidence
              </Text>
            </View>
          </View>
        </View>

        {/* Strengths */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            ✅ Strengths
          </Text>
          {strengths.split('.').filter(s=>s.trim()).map((s,i)=>(
            <View key={i} style={styles.point}>
              <View style={[styles.dot,
                {backgroundColor:'#00d4aa'}]} />
              <Text style={styles.pointText}>
                {s.trim()}
              </Text>
            </View>
          ))}
        </View>

        {/* Improvements */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            💡 Areas to Improve
          </Text>
          {improvements.split('.').filter(s=>s.trim()).map((s,i)=>(
            <View key={i} style={styles.point}>
              <View style={[styles.dot,
                {backgroundColor:'#ffb347'}]} />
              <Text style={styles.pointText}>
                {s.trim()}
              </Text>
            </View>
          ))}
        </View>

        {/* Ideal Answer */}
        <View style={styles.idealCard}>
          <Text style={styles.cardTitle}>
            🎯 Ideal Answer
          </Text>
          <Text style={styles.idealText}>{ideal}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={[styles.statVal,
              {color:ringColor}]}>
              {score.toFixed(1)}
            </Text>
            <Text style={styles.statKey}>Score</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statVal,
              {color:'#6c63ff'}]}>
              {grade}
            </Text>
            <Text style={styles.statKey}>Grade</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statVal,
              {color:'#ff6b9d'}]}>
              {questionNumber}/{totalQuestions}
            </Text>
            <Text style={styles.statKey}>Question</Text>
          </View>
        </View>

        {/* Next Button */}
        <TouchableOpacity
          style={styles.nextBtn}
          onPress={() => {
  if (sessionComplete) {
    router.push({
      pathname: '/report',
      params: {
        final_score: finalScore,
        session_id: sessionId
      }
    });
  } else if (nextQuestion && nextQuestion.length > 5) {
    router.replace({
      pathname: '/question',
      params: {
        question: nextQuestion,
        question_id: nextQuestionId,
        session_id: sessionId,
        question_number: questionNumber,
        total_questions: totalQuestions,
        job_role: jobRole,
        difficulty,
      }
    });
  } else {
    router.push('/setup');
  }
}}
        >
          <Text style={styles.nextBtnText}>
            {sessionComplete
              ? '📊 See Final Report →'
              : 'Next Question →'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.endBtn}
          onPress={() => router.push('/')}>
          <Text style={styles.endBtnText}>
            🏠 Back to Home
          </Text>
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#0a0a0f' },
  inner: { padding:20, paddingTop:50, paddingBottom:40 },
  header: { flexDirection:'row', alignItems:'center', gap:14, marginBottom:24 },
  aiIcon: { width:48, height:48, backgroundColor:'#00d4aa', borderRadius:14, alignItems:'center', justifyContent:'center' },
  aiEmoji: { fontSize:24 },
  title: { fontSize:20, fontWeight:'bold', color:'#ffffff' },
  subtitle: { fontSize:12, color:'#7070a0' },
  scoreSection: { flexDirection:'row', alignItems:'center', gap:20, backgroundColor:'#16161f', borderRadius:16, padding:20, marginBottom:16, borderWidth:1, borderColor:'#2a2a3a' },
  scoreRing: { width:90, height:90, borderRadius:45, borderWidth:7, alignItems:'center', justifyContent:'center' },
  scoreNum: { fontSize:22, fontWeight:'bold' },
  scoreOf: { fontSize:9, color:'#7070a0' },
  scoreInfo: { flex:1 },
  gradeText: { fontSize:18, fontWeight:'bold', color:'#ffffff', marginBottom:4 },
  scoreLabel: { fontSize:13, color:'#7070a0', marginBottom:8 },
  confChip: { backgroundColor:'rgba(108,99,255,0.15)', borderRadius:20, paddingHorizontal:10, paddingVertical:4, alignSelf:'flex-start', borderWidth:1, borderColor:'rgba(108,99,255,0.3)' },
  confText: { color:'#6c63ff', fontSize:11, fontWeight:'700' },
  card: { backgroundColor:'#16161f', borderRadius:14, padding:16, marginBottom:12, borderWidth:1, borderColor:'#2a2a3a', gap:10 },
  idealCard: { backgroundColor:'rgba(108,99,255,0.08)', borderRadius:14, padding:16, marginBottom:16, borderWidth:1, borderColor:'rgba(108,99,255,0.2)', gap:10 },
  cardTitle: { fontSize:12, fontWeight:'700', color:'#7070a0', textTransform:'uppercase', letterSpacing:1, marginBottom:4 },
  point: { flexDirection:'row', gap:10, alignItems:'flex-start' },
  dot: { width:6, height:6, borderRadius:3, marginTop:6, flexShrink:0 },
  pointText: { flex:1, color:'#e8e8f0', fontSize:13, lineHeight:20 },
  idealText: { color:'#e8e8f0', fontSize:13, lineHeight:22 },
  statsRow: { flexDirection:'row', gap:10, marginBottom:20 },
  statBox: { flex:1, backgroundColor:'#16161f', borderRadius:12, padding:14, alignItems:'center', borderWidth:1, borderColor:'#2a2a3a' },
  statVal: { fontSize:20, fontWeight:'bold' },
  statKey: { fontSize:11, color:'#7070a0', marginTop:3 },
  nextBtn: { backgroundColor:'#6c63ff', padding:16, borderRadius:14, alignItems:'center', marginBottom:10 },
  nextBtnText: { color:'#ffffff', fontSize:16, fontWeight:'bold' },
  endBtn: { backgroundColor:'#16161f', borderWidth:1, borderColor:'#2a2a3a', padding:16, borderRadius:14, alignItems:'center', marginBottom:40 },
  endBtnText: { color:'#7070a0', fontSize:14, fontWeight:'600' },
});