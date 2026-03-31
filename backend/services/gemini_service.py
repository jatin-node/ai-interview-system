import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

async def generate_questions(role: str, difficulty: str, count: int):
    try:
        prompt = f"""
You are a professional technical interviewer.
Generate {count} interview questions for the role: {role}.
Difficulty: {difficulty}
Rules:
- Questions must test real practical understanding
- Do not include explanations
- Return ONLY the questions
- One question per line
"""
        response = client.models.generate_content(
            model="gemini-3-flash-preview",
            contents=prompt
        )

        text = response.text.strip()
        questions = []
        for line in text.split("\n"):
            q = line.strip()
            if not q:
                continue
            if q[0].isdigit():
                q = q.split(".", 1)[-1].strip()
            questions.append(q)

        return questions[:count]

    except Exception as e:
        print(f"⚠ Gemini error (using fallback): {e}")
        # fallback so the app keeps working during quota limits
        fallback = [
            f"Walk me through how you would design a scalable system for {role}.",
            f"Describe a difficult bug you debugged and how you resolved it.",
            f"How do you prioritize tasks when working under tight deadlines?",
            f"What is your approach to writing clean, maintainable code?",
            f"Explain a time you had to learn a new technology quickly.",
        ]
        return fallback[:count]