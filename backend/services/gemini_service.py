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
            print(f"🔗 Calling Gemini API (attempt {attempt + 1}/{retries})...")
            response = await asyncio.to_thread(
                client.models.generate_content,
                model="gemini-3-flash-preview",
                # model="gemini-1.5-flash",
                # model="gemini-2.5-flash",
                contents=prompt
            )

            if not response or not response.text:
                raise ValueError("Empty response from Gemini")

            print(f"✅ Gemini response received ({len(response.text)} chars)")
            return response.text

        except Exception as e:
            print(f"⚠️ Gemini API error (attempt {attempt + 1}): {str(e)}")
            
            if attempt == retries - 1:
                print(f"❌ FINAL FAILURE: Gemini API failed after {retries} attempts")
                raise e

            wait = (2 ** attempt) + random.uniform(0, 1)
            print(f"⏳ Retrying in {wait:.1f} seconds...")
            await asyncio.sleep(wait)


async def generate_questions(role: str, difficulty: str, count: int, resume_context=None):
    try:
        prompt = f"""
        You are a professional technical interviewer.

        Generate {count} interview questions for the role: {role}.

        Difficulty Level: {difficulty}

        Difficulty Mapping:
        - Easy (Score ~30/100): Basic concepts, definitions, direct understanding
        - Medium (Score ~60/100): Concept explanation, practical understanding, comparisons
        - Hard (Score ~90/100): Scenario-based, system thinking, deeper reasoning

        Rules:
        - Questions must test real practical understanding
        - Do not include explanations
        - Return ONLY the questions
        - One question per line
        - It is an oral interview, so avoid coding or writing tasks
        - Questions should be answerable in 2-3 sentences
        - If resume context is provided, tailor questions accordingly
        """

        text = await call_gemini(prompt)

        return [q.strip() for q in text.split("\n") if q.strip()][:count]

    except:
        return [
            "Explain system design.",
            "Describe a bug you fixed.",
            "How do you optimize code?"
        ][:count]