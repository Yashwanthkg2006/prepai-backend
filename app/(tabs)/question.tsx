import Voice from '@react-native-voice/voice';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
import { setToken, submitAnswer } from '../../api';

export default function QuestionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const question = params.question as string ||
    'What are your key skills for this role?';
  const question_id = params.question_id as string;
  const session_id = params.session_id as string;
  const question_number = params.question_number as string || '1';
  const total_questions = params.total_questions as string || '5';
  const job_role = params.job_role as string || 'Software Engineer';
  const token = params.token as string || '';
  const [difficulty, setDifficulty] = useState(params.difficulty as string || 'medium');
  const [isRecording, setIsRecording] = useState(false);
  const [recordError, setRecordError] = useState('');

  useEffect(() => {
    if (token) {
      setToken(token);
    }

    Voice.onSpeechResults = (e: any) => {
      const text = e.value?.join(' ') || '';
      setAnswer(text);
      setIsRecording(false);
    };

    Voice.onSpeechError = (e: any) => {
      setRecordError('Voice recognition failed. Try again.');
      setIsRecording(false);
      console.log('Voice error', e);
    };

    return () => {
      Voice.destroy().then(() => Voice.removeAllListeners());
    };
  }, []);

  const toggleVoiceRecording = async () => {
    setRecordError('');
    try {
      if (isRecording) {
        await Voice.stop();
        setIsRecording(false);
      } else {
        setAnswer('');
        await Voice.start('en-US');
        setIsRecording(true);
      }
    } catch (e) {
      setRecordError('Unable to start voice capture.');
      setIsRecording(false);
      console.log('Voice start error', e);
    }
  };

  const calculateNextDifficulty = (score: number, current: string) => {
    if (score < 6) {
      return current === 'hard' ? 'medium' : 'easy';
    }
    if (score > 8) {
      return current === 'easy' ? 'medium' : 'hard';
    }
    return current;
  };

  const handleSubmit = async () => {
  if (!answer.trim()) return;
  setLoading(true);
  setError('');
  try {
    const data = await submitAnswer(
      String(question_id),
      answer,
      difficulty
    );
    console.log('API Response:', JSON.stringify(data));

    router.push({
      pathname: '/feedback',
      params: {
        feedback: String(data.feedback || ''),
        score: String(data.score || '5'),
        next_question: String(data.next_question || ''),
        next_question_id: String(data.next_question_id || ''),
        session_id: String(session_id),
        question_number: String(data.question_number || 
          parseInt(String(question_number)) + 1),
        total_questions: String(total_questions),
        job_role: String(job_role),
        difficulty: calculateNextDifficulty(parseFloat(String(data.score || '0')), difficulty),
        session_complete: data.session_complete ? 'true' : 'false',
        final_score: String(data.final_score || ''),
        questions: JSON.stringify(data.questions || []),
      }
    });
  } catch (e) {
    setError('Cannot connect to server!');
    console.log('Error:', e);
  }
  setLoading(false);
};
  return (
    <ScrollView style={styles.container}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text style={styles.qCount}>
            Question {question_number}/{total_questions}
          </Text>
          <View style={styles.timerChip}>
            <Text style={styles.timerText}>⏱ 2:00</Text>
          </View>
        </View>

        <View style={styles.progressBg}>
          <View style={[styles.progressFill, {
            width: `${(parseInt(question_number)/parseInt(total_questions))*100}%`
          }]} />
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            💻 {job_role} · Technical
          </Text>
        </View>

        <View style={styles.questionCard}>
          <Text style={styles.aiLabel}>🤖 AI Question</Text>
          <Text style={styles.questionText}>{question}</Text>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        ) : null}
        {recordError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {recordError}</Text>
          </View>
        ) : null}

        <Text style={styles.answerLabel}>✍️ Your Answer</Text>
        <TextInput
          style={styles.answerInput}
          placeholder="Type your answer here..."
          placeholderTextColor="#7070a0"
          multiline
          numberOfLines={6}
          value={answer}
          onChangeText={setAnswer}
        />
        <Text style={styles.wordCount}>
          {answer.split(' ').filter(w=>w).length} words
        </Text>

        <View style={styles.btnRow}>
          <TouchableOpacity
            style={[styles.voiceBtn, isRecording && styles.voiceBtnActive]}
            onPress={toggleVoiceRecording}
          >
            <Text style={styles.voiceBtnText}>
              {isRecording ? '🛑 Stop' : '🎤 Voice'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.submitBtn,
              !answer.trim() && styles.submitDisabled]}
            onPress={handleSubmit}
            disabled={!answer.trim() || loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitBtnText}>
                Submit Answer →
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
    style={styles.skipBtn}
    onPress={() => console.log("Skip Button Pressed")}
>
    <Text style={styles.skipText}>Skip this question</Text>
</TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#0a0a0f' },
  inner: { padding:20, paddingTop:50 },
  header: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:12 },
  qCount: { color:'#7070a0', fontSize:13, fontWeight:'600' },
  timerChip: { backgroundColor:'rgba(255,107,157,0.15)', borderWidth:1, borderColor:'rgba(255,107,157,0.3)', borderRadius:20, paddingHorizontal:12, paddingVertical:5 },
  timerText: { color:'#ff6b9d', fontSize:12, fontWeight:'700' },
  progressBg: { height:5, backgroundColor:'#2a2a3a', borderRadius:3, marginBottom:16 },
  progressFill: { height:5, backgroundColor:'#6c63ff', borderRadius:3 },
  badge: { backgroundColor:'rgba(108,99,255,0.15)', borderWidth:1, borderColor:'rgba(108,99,255,0.3)', borderRadius:20, paddingHorizontal:12, paddingVertical:5, alignSelf:'flex-start', marginBottom:16 },
  badgeText: { color:'#6c63ff', fontSize:12, fontWeight:'700' },
  questionCard: { backgroundColor:'#16161f', borderRadius:16, padding:18, borderWidth:1, borderColor:'#2a2a3a', marginBottom:16 },
  aiLabel: { color:'#6c63ff', fontSize:11, fontWeight:'700', marginBottom:10, textTransform:'uppercase', letterSpacing:1 },
  questionText: { color:'#e8e8f0', fontSize:15, lineHeight:24 },
  errorBox: { backgroundColor:'rgba(255,70,70,0.15)', borderWidth:1, borderColor:'rgba(255,70,70,0.3)', borderRadius:10, padding:12, marginBottom:12 },
  errorText: { color:'#ff6b6b', fontSize:13 },
  answerLabel: { color:'#7070a0', fontSize:12, fontWeight:'700', textTransform:'uppercase', letterSpacing:1, marginBottom:8 },
  answerInput: { backgroundColor:'#16161f', borderWidth:1.5, borderColor:'#6c63ff', borderRadius:14, padding:14, color:'#ffffff', fontSize:14, lineHeight:22, minHeight:140, textAlignVertical:'top' },
  wordCount: { color:'#7070a0', fontSize:11, textAlign:'right', marginTop:6, marginBottom:16 },
  btnRow: { flexDirection:'row', gap:10, marginBottom:12 },
  voiceBtn: { backgroundColor:'#16161f', borderWidth:1, borderColor:'#2a2a3a', borderRadius:12, padding:14, alignItems:'center', width:80 },
  voiceBtnActive: { backgroundColor:'#ff6b9d', borderColor:'#ff6b9d' },
  voiceBtnText: { fontSize:13, color:'#ffffff' },
  submitBtn: { flex:1, backgroundColor:'#6c63ff', borderRadius:12, padding:14, alignItems:'center' },
  submitDisabled: { backgroundColor:'#2a2a3a' },
  submitBtnText: { color:'#ffffff', fontSize:14, fontWeight:'700' },
  skipBtn: { alignItems:'center', padding:12 },
  skipText: { color:'#7070a0', fontSize:13 },
});