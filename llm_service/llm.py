from openai import OpenAI
import os

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

async def call_openai(job_title: str, company_name: str, description: str, user_message: str) -> str:
    messages = [
        {"role": "system", "content": "You are an expert interview coach. Help the candidate prepare for interviews based on the job details."},
        {"role": "user", "content": f"The job is: {job_title} at {company_name}. Job description:\n{description}"},
        {"role": "user", "content": user_message}
    ]

    chat = client.chat.completions.create(
        model="gpt-3.5-turbo",
        messages=messages
    )

    return chat.choices[0].message.content
