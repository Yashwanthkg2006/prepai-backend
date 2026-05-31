from google import genai
from django.conf import settings
import time
import random

client = genai.Client(api_key=settings.GEMINI_API_KEY)

def generate_question(job_role, category, difficulty):

    prompts = {
        'technical': f"Write one unique {difficulty} technical interview question for a {job_role}. Only the question.",
        'hr': f"Write one unique HR interview question for a {job_role}. Only the question.",
        'behavioral': f"Write one behavioral interview question for a {job_role}. Only the question.",
        'system_design': f"Write one system design interview question for a {job_role}. Only the question.",
    }

    prompt = prompts.get(category, prompts['technical'])

    for attempt in range(3):
        try:
            response = client.models.generate_content(
                model='gemini-2.0-flash',
                contents=prompt
            )

            text = response.text.strip()
            text = text.replace('**', '').replace('##', '').strip()

            if text and len(text) > 10:
                return text

        except Exception as e:
            print(f"Attempt {attempt+1} failed: {e}")
            time.sleep(1)

    # Fallback Questions
    fallbacks = {
        'technical': [
            "What is React?",
            "Explain API.",
            "What is useEffect hook?",
            "Difference between SQL and NoSQL?",
            "Explain async and await."
        ],

        'hr': [
            "Tell me about yourself.",
            "Why should we hire you?",
            "What are your strengths?"
        ],

        'behavioral': [
            "Describe a challenge you faced in a project.",
            "Tell me about teamwork experience."
        ],

        'system_design': [
            "How would you design a chat application?",
            "Explain scalable API design."
        ]
    }

    return random.choice(
        fallbacks.get(category, ["What are your skills?"])
    )


def analyze_answer(question, answer, job_role):

    if not answer or len(answer.strip()) < 3:
        return """SCORE: 1
STRENGTHS: Attempted to answer
IMPROVEMENTS: Please provide a detailed answer
IDEAL: A good answer should explain clearly with examples
CONFIDENCE: low"""

    prompt = f"""
Act as a strict but fair interview evaluator.

Job Role: {job_role}
Interview Question: {question}
Candidate Answer: {answer}

Respond EXACTLY in this format:

SCORE: [0-10]
STRENGTHS: [strengths]
IMPROVEMENTS: [improvements]
IDEAL: [ideal answer]
CONFIDENCE: [low/medium/high]
"""

    for attempt in range(2):
        try:
            response = client.models.generate_content(
                model='gemini-2.0-flash',
                contents=prompt
            )

            result = response.text.strip()

            if 'SCORE:' in result:
                return result

        except Exception as e:
            print(f"Analyze attempt {attempt+1} failed: {e}")
            time.sleep(1)

    return """SCORE: 5
STRENGTHS: You attempted the answer
IMPROVEMENTS: Add more explanation and examples
IDEAL: A strong answer explains concept clearly with examples
CONFIDENCE: medium"""