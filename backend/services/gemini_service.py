import os
import asyncio
import random
from google import genai
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


async def call_gemini(prompt: str, retries=3):
    """
    Call Google Gemini API with retry logic.
    Uses exponential backoff for failed requests.
    """
    for attempt in range(retries):
        try:
            response = await asyncio.to_thread(
                client.models.generate_content,
                model="gemini-3-flash-preview",  # Latest Gemini model
                contents=prompt
            )

            if not response.text:
                raise ValueError("Empty response from Gemini")

            return response.text

        except Exception as e:
            if attempt == retries - 1:
                raise e

            wait = (2 ** attempt) + random.uniform(0, 1)
            await asyncio.sleep(wait)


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

        text = await call_gemini(prompt)

        return [q.strip() for q in text.split("\n") if q.strip()][:count]

    except:
        return [
            "Explain system design.",
            "Describe a bug you fixed.",
            "How do you optimize code?"
        ][:count]