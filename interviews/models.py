from django.db import models
from django.contrib.auth.models import User

class InterviewSession(models.Model):
    CATEGORY_CHOICES = [
        ('technical', 'Technical'),
        ('hr', 'HR'),
        ('behavioral', 'Behavioral'),
        ('system_design', 'System Design'),
    ]
    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]
    user = models.ForeignKey(
        User, on_delete=models.CASCADE
    )
    category = models.CharField(
        max_length=20, choices=CATEGORY_CHOICES
    )
    job_role = models.CharField(max_length=100)
    difficulty = models.CharField(
        max_length=10, choices=DIFFICULTY_CHOICES
    )
    total_questions = models.IntegerField(default=5)
    score = models.FloatField(null=True, blank=True)
    is_completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.job_role}"

class Question(models.Model):
    session = models.ForeignKey(
        InterviewSession, on_delete=models.CASCADE
    )
    question_text = models.TextField()
    user_answer = models.TextField(blank=True)
    ai_feedback = models.TextField(blank=True)
    score = models.FloatField(null=True, blank=True)
    question_number = models.IntegerField(default=1)

    def __str__(self):
        return f"Q{self.question_number} - {self.session}"