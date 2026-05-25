import os

# Maximum file size allowed: 10MB (10 * 1024 * 1024 bytes)
MAX_FILE_SIZE = 10 * 1024 * 1024

# Allowed file mime types
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp", "image/jpg"}

# Model configuration
MODEL_NAME = 'vit_base_patch16_224'
NUM_CLASSES = 3
IMG_SIZE = 224

# Determine default model path on disk dynamically
# 1. Check local workspace layout (3 levels up: e:\KneeGrade\Model\best_model.pth)
PATH_LOCAL = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 
    "Model", 
    "best_model.pth"
)

# 2. Check container/packaged layout (2 levels up: app/Model/best_model.pth)
PATH_CONTAINER = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 
    "Model", 
    "best_model.pth"
)

DEFAULT_MODEL_PATH = PATH_LOCAL if os.path.exists(PATH_LOCAL) else PATH_CONTAINER
MODEL_PATH = os.environ.get("MODEL_PATH", DEFAULT_MODEL_PATH)

# Grade labels mapping
CLASS_MAP = {
    0: {
        "grade": "Grade 2", 
        "severity": "Moderate", 
        "description": "Moderate joint space narrowing, moderate osteophyte formation, and mild subchondral sclerosis."
    },
    1: {
        "grade": "Grade 3", 
        "severity": "Severe", 
        "description": "Severe joint space narrowing, multiple moderate osteophytes, marked subchondral sclerosis, and possible bone contour deformity."
    },
    2: {
        "grade": "Grade 4", 
        "severity": "Extreme", 
        "description": "Extreme joint space narrowing with bone-on-bone contact, large osteophytes, severe subchondral sclerosis, and obvious bone deformity."
    }
}
