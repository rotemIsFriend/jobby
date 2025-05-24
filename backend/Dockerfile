# backend/Dockerfile

FROM python:3.12-slim

# התקנת תלויות רק בשכבה אחת (להאצת הבנייה)
RUN apt-get update && apt-get install -y \
    curl \
    ca-certificates \
    --no-install-recommends && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

# קביעת ספריית העבודה
WORKDIR /app

# התקנת תלויות Python לפני העתקת כל הקוד (כדי לנצל cache)
COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

# עכשיו נעתיק את קבצי האפליקציה
COPY ./app ./app

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
