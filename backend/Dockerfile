FROM python:3.10-slim

# Set environment variables for clean logs and Python imports
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PORT=7860 \
    HOME=/home/user

# Install system dependencies (OpenCV headless requires GL libraries)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libgl1 \
    libglib2.0-0 \
    git \
    && rm -rf /var/lib/apt/lists/*

# Create a secure non-root user (Hugging Face runs containers with UID 1000)
RUN useradd -m -u 1000 user
WORKDIR $HOME/app

# Install pip requirements
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy all application files (setting proper ownership for user 1000)
COPY --chown=user:user . .

# Expose Hugging Face Space port
EXPOSE 7860

# Switch to the non-root user
USER user

# Run the FastAPI server via Uvicorn
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "7860"]
