from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Avg
from .serializers import RegisterSerializer, UserSerializer
from .models import UserProfile
from interviews.models import InterviewSession

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'Registration successful!',
            'username': user.username,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    try:
        user = User.objects.get(username=username)
        if user.check_password(password):
            refresh = RefreshToken.for_user(user)
            return Response({
                'message': 'Login successful!',
                'username': user.username,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            })
        return Response(
            {'error': 'Wrong password'},
            status=status.HTTP_400_BAD_REQUEST
        )
    except User.DoesNotExist:
        return Response(
            {'error': 'User not found'},
            status=status.HTTP_404_NOT_FOUND
        )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile(request):
    user = request.user
    user_profile = None
    try:
        user_profile = UserProfile.objects.get(user=user)
    except UserProfile.DoesNotExist:
        pass

    completed_sessions = InterviewSession.objects.filter(
        user=user,
        is_completed=True
    )
    avg_score = completed_sessions.aggregate(avg_score=Avg('score'))['avg_score'] or 0
    total_sessions = completed_sessions.count()

    return Response({
        'username': user.username,
        'email': user.email,
        'target_role': user_profile.target_role if user_profile else '',
        'total_sessions': total_sessions,
        'avg_score': round(avg_score, 1),
    })