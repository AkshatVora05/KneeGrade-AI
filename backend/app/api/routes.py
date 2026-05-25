from fastapi import APIRouter, UploadFile, File, HTTPException, status
from app.config import ALLOWED_CONTENT_TYPES, MAX_FILE_SIZE, MODEL_PATH
from app.services.classifier import run_inference
from app.services import classifier

router = APIRouter(prefix="/api")

@router.get("/health")
def healthcheck():
    """Endpoint to inspect backend server health and model loaded state"""
    model_status = "loaded" if classifier.model is not None else "not_loaded"
    return {
        "status": "healthy",
        "model_status": model_status,
        "model_path": MODEL_PATH
    }


@router.post("/predict")
async def predict(file: UploadFile = File(...)):
    """
    Handles knee radiograph image upload and runs osteoarthritis grade classification.
    Performs robust file validation (mime-type verification and 10MB limit enforcement).
    """
    # 1. Verify file content/mime type
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type: {file.content_type}. Please upload a JPEG, PNG, or WebP image."
        )
        
    # 2. Verify file size (stream read in chunks to avoid memory spikes)
    size = 0
    contents = b""
    chunk_size = 1024 * 1024  # 1MB chunks
    
    while True:
        chunk = await file.read(chunk_size)
        if not chunk:
            break
            
        size += len(chunk)
        if size > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="File too large. Maximum size allowed is 10MB."
            )
        contents += chunk
        
    # 3. Execute inference using classifier service
    try:
        results = run_inference(contents)
        return results
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(val_err)
        )
    except RuntimeError as run_err:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(run_err)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An unexpected error occurred during prediction: {str(e)}"
        )
