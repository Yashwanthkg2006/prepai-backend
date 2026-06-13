import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { getToken, startSession, uploadResume } from '../../api';

export default function SetupScreen() {
  const [category, setCategory] = useState('technical');
  const [difficulty, setDifficulty] = useState('medium');
  const [questions, setQuestions] = useState(5);
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);
  const [resumeFile, setResumeFile] = useState<{ uri: string; name: string } | null>(null);
  const router = useRouter();

  const categories = [
    { id: 'technical', icon: '💻', label: 'Technical' },
    { id: 'hr', icon: '🤝', label: 'HR Round' },
    { id: 'behavioral', icon: '🧠', label: 'Behavioral' },
    { id: 'system_design', icon: '💼', label: 'System Design' },
  ];

  const difficulties = [
    { id: 'easy', label: 'Easy', color: '#00d4aa' },
    { id: 'medium', label: 'Medium', color: '#ffb347' },
    { id: 'hard', label: 'Hard', color: '#ff6b9d' },
  ];

  const roles = [
    'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 
    'Data Scientist', 'Mobile App Developer', 'DevOps Engineer',
    'UI/UX Designer', 'AI Engineer', 'Data Analyst', 
    'Machine Learning Engineer', 'Product Manager', 'Business Analyst',
  ];

  const handleStart = async () => {
    if (!role) {
      setError('Please select a job role!');
      return;
    }

    const token = getToken();
    if (!token) {
      setError('Please login first to continue.');
      router.push('/login');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      let sessionData: any;
      if (resumeFile) {
        sessionData = await uploadResume(resumeFile.uri, resumeFile.name, role, category, difficulty);
      } else {
        sessionData = await startSession(role, category, difficulty, questions);
      }

      if (!sessionData?.session_id) {
        throw new Error('Could not create interview session.');
      }

      router.push({
        pathname: '/question',
        params: {
          question: String(sessionData.question || ''),
          question_id: String(sessionData.question_id || ''),
          session_id: String(sessionData.session_id || ''),
          question_number: String(sessionData.question_number || '1'),
          total_questions: String(sessionData.total_questions || questions),
          job_role: role,
          difficulty,
        }
      });
    } catch (e: any) {
      setError(e?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const pickResumeFile = async () => {
    setError('');
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });

    if (result.assets && result.assets.length > 0) {
      const file = result.assets[0];
      setResumeFile({ uri: file.uri, name: file.name || 'resume.pdf' });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.inner}>

        <Text style={styles.pageTitle}>Setup Interview</Text>
        <Text style={styles.pageSub}>Customize your practice session</Text>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        ) : null}

        {/* Category */}
        <Text style={styles.sectionLabel}>📂 Select Category</Text>
        <View style={styles.catGrid}>
          {categories.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[styles.catCard, category === c.id && styles.catCardActive]}
              onPress={() => setCategory(c.id)}
            >
              <Text style={styles.catIcon}>{c.icon}</Text>
              <Text style={[styles.catLabel, category === c.id && styles.catLabelActive]}>
                {c.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Job Role */}
        <Text style={styles.sectionLabel}>💼 Job Role</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.roleRow}>
            {roles.map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.roleBtn, role === r && styles.roleBtnActive]}
                onPress={() => setRole(r)}
              >
                <Text style={[styles.roleBtnText, role === r && styles.roleBtnTextActive]}>
                  {r}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Difficulty & Questions & Resume Upload & Summary & Start Button */}
        {/* (rest of your UI code remains similar) */}

        <TouchableOpacity style={styles.startBtn} onPress={handleStart} disabled={loading}>
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#fff" />
              <Text style={styles.loadingText}>Gemini AI generating question...</Text>
            </View>
          ) : (
            <Text style={styles.startBtnText}>
              {resumeFile ? '📄 Upload Resume & Start' : '🚀 Start Interview'}
            </Text>
          )}
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  inner: { padding: 20, paddingTop: 50 },
  pageTitle: { fontSize: 26, fontWeight: 'bold', color: '#ffffff', marginBottom: 6 },
  pageSub: { fontSize: 14, color: '#7070a0', marginBottom: 28 },
  errorBox: { backgroundColor: 'rgba(255,70,70,0.15)', borderRadius: 10, padding: 12, marginBottom: 16 },
  errorText: { color: '#ff6b6b', fontSize: 13 },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: '#7070a0', marginTop: 20, marginBottom: 12 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catCard: { width: '47%', backgroundColor: '#16161f', borderRadius: 14, padding: 16, borderWidth: 1.5, borderColor: '#2a2a3a', alignItems: 'center' },
  catCardActive: { borderColor: '#6c63ff', backgroundColor: 'rgba(108,99,255,0.12)' },
  catIcon: { fontSize: 28, marginBottom: 8 },
  catLabel: { fontSize: 13, fontWeight: '700', color: '#7070a0' },
  catLabelActive: { color: '#6c63ff' },
  roleRow: { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  roleBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#2a2a3a', backgroundColor: '#16161f' },
  roleBtnActive: { borderColor: '#6c63ff', backgroundColor: 'rgba(108,99,255,0.15)' },
  roleBtnText: { color: '#7070a0', fontSize: 12, fontWeight: '600' },
  roleBtnTextActive: { color: '#6c63ff' },
  diffRow: { flexDirection: 'row', gap: 10 },
  diffBtn: { flex: 1, padding: 12, borderRadius: 12, borderWidth: 1.5, borderColor: '#2a2a3a', alignItems: 'center', backgroundColor: '#16161f' },
  startBtn: { backgroundColor: '#6c63ff', padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 30, marginBottom: 40 },
  startBtnText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  loadingText: { color: '#ffffff', fontSize: 14 },
  // Add more styles if needed...
});