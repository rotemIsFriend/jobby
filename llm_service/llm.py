from openai import OpenAI
import os

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

async def call_openai(job_title: str, company_name: str, description: str, user_message: str) -> str:
    try:
        # Check if this is a welcome/start message
        is_welcome = any(phrase in user_message.lower() for phrase in ["hello", "start", "begin", "practice"])
        
        if is_welcome:
            system_prompt = f"""You are an expert interview coach helping a candidate prepare for the {job_title} position at {company_name}.

Job Description: {description[:500]}

Your role:
1. Welcome the candidate warmly
2. Ask relevant interview questions based on the job requirements
3. Provide constructive feedback on their responses
4. Help them improve their interview skills

Keep responses professional, encouraging, and focused on the specific role."""

            user_prompt = f"Hello! I'm preparing for the {job_title} role at {company_name}. Please welcome me and ask me the first interview question based on this position."
        else:
            system_prompt = f"""You are an expert interview coach for the {job_title} position at {company_name}.

Job Description: {description[:500]}

Provide constructive feedback on the candidate's response and ask a relevant follow-up question."""

            user_prompt = user_message

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]

        print(f"🔍 DEBUG: Calling OpenAI for {job_title} at {company_name}")
        
        chat = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,
            max_tokens=500,
            temperature=0.7
        )

        response = chat.choices[0].message.content
        print(f"🔍 DEBUG: OpenAI response: {response[:100]}...")
        
        return response
        
    except Exception as e:
        print(f"❌ ERROR calling OpenAI: {e}")
        raise e