import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { getHistory } from '../../api';

export default function HistoryScreen() {
  const router = useRouter();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getHistory();
        if (Array.isArray(data)) {
          setHistory(data);
        } else if (data?.results) {
          setHistory(data.results);
        } else {
          setHistory([]);
        }
      } catch (e) {
        console.log('History fetch failed', e);
        setError('Unable to load history.');
      }
      setLoading(false);
    };

    loadHistory();
  }, []);

  const renderSession = ({ item, index }) => {
    const title = item.title || item.job_role || `Session ${index + 1}`;
    const score = item.final_score || item.score || item.total_score || 0;
    const questionCount = item.questions?.length || item.total_questions || item.question_count || 0;
    const questionsPayload = item.questions || item.question_scores || item.scores || [];

    return (
      <View style={styles.sessionCard}>
        <View>
          <Text style={styles.sessionTitle}>{title}</Text>
          <Text style={styles.sessionMeta}>
            Score {score} · {questionCount} questions
          </Text>
        </View>
        <TouchableOpacity
          style={styles.viewBtn}
          onPress={() => {
            router.push({
              pathname: '/report',
              params: {
                final_score: String(score),
                questions: JSON.stringify(questionsPayload),
              }
            });
          }}
        >
          <Text style={styles.viewBtnText}>View Report</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#6c63ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Interview History</Text>
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}
      {history.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No completed interviews yet.</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item, index) => String(item.id || item.session_id || index)}
          renderItem={renderSession}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
    padding: 20,
    paddingTop: 50,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0a0f',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 20,
  },
  errorText: {
    color: '#ff6b6b',
    marginBottom: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: '#7070a0',
    fontSize: 14,
  },
  list: {
    paddingBottom: 40,
  },
  sessionCard: {
    backgroundColor: '#16161f',
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#2a2a3a',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  sessionMeta: {
    color: '#7070a0',
    fontSize: 12,
  },
  viewBtn: {
    backgroundColor: '#6c63ff',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  viewBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
});
