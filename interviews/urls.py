from django.urls import path
from . import views

urlpatterns = [
    path('start/', views.start_session),
    path('answer/', views.submit_answer),
    path('history/', views.get_history),
    path('stats/', views.get_stats),
]