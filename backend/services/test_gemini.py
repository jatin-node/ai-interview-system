import time
import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


def test_generation(role, difficulty, count):

    prompt = f"""
You are a professional technical interviewer.

Generate {count} interview questions for the role: {role}.

Difficulty: {difficulty}

Return ONLY the questions.
"""

    start = time.time()

    response = client.models.generate_content(
        model="gemini-3-flash-preview",
        contents=prompt
    )

    end = time.time()

    response_time = round(end - start, 2)

    print("\n==============================")
    print("Role:", role)
    print("Difficulty:", difficulty)
    print("Questions:", count)
    print("Response Time:", response_time, "seconds")
    print("==============================")

    # print("\nGenerated Questions:\n")
    # print(response.text)


# Run tests
test_generation("Software Engineer", "Medium", 2)
# test_generation("Backend Developer", "Hard", 10)
# test_generation("Data Scientist", "Easy", 5)
# test_generation("DevOps Engineer", "Medium", 7)