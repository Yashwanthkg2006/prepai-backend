from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Avg
from .models import InterviewSession, Question
from ai_engine.services import generate_question, analyze_answer

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def start_session(request):
    session = InterviewSession.objects.create(
        user=request.user,
        category=request.data.get('category', 'technical'),
        job_role=request.data.get('job_role', 'Software Engineer'),
        difficulty=request.data.get('difficulty', 'medium'),
        total_questions=request.data.get('total_questions', 5)
    )
    question_text = generate_question(
        session.job_role,
        session.category,
        session.difficulty
    )
    question = Question.objects.create(
        session=session,
        question_text=question_text,
        question_number=1
    )
    return Response({
        'session_id': session.id,
        'question_id': question.id,
        'question': question_text,
        'question_number': 1,
        'current_question': 1,
        'total_questions': session.total_questions
    }, status=status.HTTP_201_CREATED)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_answer(request):
    try:
        question = Question.objects.get(
            id=request.data.get('question_id')
        )
        question.user_answer = request.data.get('answer', '')
        feedback = analyze_answer(
            question.question_text,
            question.user_answer,
            question.session.job_role
        )
        question.ai_feedback = feedback
        try:
            score_line = [l for l in feedback.split('\n') if 'SCORE:' in l][0]
            question.score = float(score_line.split(':')[1].strip())
        except:
            question.score = 5.0
        question.save()
        session = question.session
        current_q_num = question.question_number
        if current_q_num < session.total_questions:
            next_question_text = generate_question(
                session.job_role,
                session.category,
                session.difficulty
            )
            next_question = Question.objects.create(
                session=session,
                question_text=next_question_text,
                question_number=current_q_num + 1
            )
            return Response({
                'feedback': feedback,
                'score': question.score,
                'next_question_id': next_question.id,
                'next_question': next_question_text,
                'question_number': current_q_num + 1,
                'current_question': current_q_num,
                'total_questions': session.total_questions,
                'is_last': current_q_num + 1 == session.total_questions
            })
        else:
            all_questions = Question.objects.filter(session=session).order_by('question_number')
            scores = [q.score for q in all_questions if q.score is not None]
            avg = sum(scores) / len(scores) if scores else 0
            session.score = avg
            session.is_completed = True
            session.save()
            return Response({
                'feedback': feedback,
                'score': question.score,
                'session_complete': True,
                'final_score': avg,
                'current_question': current_q_num,
                'total_questions': session.total_questions,
                'questions': [
                    {
                        'id': q.id,
                        'question_number': q.question_number,
                        'question_text': q.question_text,
                        'user_answer': q.user_answer,
                        'ai_feedback': q.ai_feedback,
                        'score': q.score
                    }
                    for q in all_questions
                ]
            })
    except Question.DoesNotExist:
        return Response({'error': 'Question not found'}, status=404)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_history(request):
    sessions = InterviewSession.objects.filter(
        user=request.user
    ).order_by('-created_at')
    data = []
    for s in sessions:
        data.append({
            'id': s.id,
            'job_role': s.job_role,
            'category': s.category,
            'difficulty': s.difficulty,
            'score': s.score,
            'is_completed': s.is_completed,
            'total_questions': s.total_questions,
            'date': s.created_at.strftime('%d %b %Y'),
            'created_at': s.created_at.isoformat()
        })
    return Response(data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_stats(request):
    sessions = InterviewSession.objects.filter(user=request.user).order_by('-created_at')
    total_interviews = sessions.count()
    completed_sessions = sessions.filter(is_completed=True)
    average_score = completed_sessions.aggregate(avg_score=Avg('score'))['avg_score'] or 0
    latest = sessions.first()
    latest_result = None
    if latest:
        latest_result = {
            'id': latest.id,
            'job_role': latest.job_role,
            'score': latest.score,
            'date': latest.created_at.strftime('%d %b %Y'),
            'category': latest.category,
            'difficulty': latest.difficulty,
            'is_completed': latest.is_completed,
        }
    return Response({
        'total_interviews': total_interviews,
        'average_score': round(average_score, 1),
        'latest_interview': latest_result,
    })