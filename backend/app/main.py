import os
import sys
import uvicorn

# Ensure the parent directory is in sys.path to resolve 'app' correctly
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import MODEL_PATH
from app.services.classifier import load_model
from app.api.routes import router

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle event manager to load the model on startup"""
    try:
        load_model(MODEL_PATH)
    except Exception as e:
        print(f"CRITICAL WARNING: Failed to preload model on startup! {e}")
        print("FastAPI will start, but predictions will fail until model weights are available.")
    yield
    # Cleanup operations (if any) go here
    pass


# Initialize FastAPI app
app = FastAPI(
    title="KneeGrade",
    description="Clean, modular FastAPI service for predicting KOA severity (Grades 2, 3, 4) from radiographs.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for Next.js frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://kneegrade-ai.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include endpoint routes
app.include_router(router)


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
