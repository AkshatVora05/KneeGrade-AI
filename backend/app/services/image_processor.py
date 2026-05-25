import base64
import cv2
import numpy as np
from PIL import Image
import torchvision.transforms as transforms
from app.config import IMG_SIZE

def load_and_resize_image(image_bytes: bytes) -> np.ndarray:
    """Reads image from raw bytes and resizes it to standard square size"""
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Invalid image file format")
    # Resize to standard size (224x224) to align crop coordinates
    return cv2.resize(img, (IMG_SIZE, IMG_SIZE))


def crop_joint_space(img: np.ndarray) -> np.ndarray:
    """Crops the knee joint space region (rows 75 to 175)"""
    return img[75:175, :]


def apply_contrast_enhancement(cropped_img: np.ndarray) -> np.ndarray:
    """Converts the image to grayscale and applies CLAHE contrast enhancement"""
    if len(cropped_img.shape) == 3 and cropped_img.shape[2] == 3:
        gray_img = cv2.cvtColor(cropped_img, cv2.COLOR_BGR2GRAY)
    else:
        gray_img = cropped_img
        
    clahe = cv2.createCLAHE(clipLimit=3)
    return clahe.apply(gray_img)


def encode_visualization_base64(enhanced_img: np.ndarray) -> str:
    """Resizes the preprocessed slice back to a square and encodes it as a base64 string"""
    viz_img = cv2.resize(enhanced_img, (IMG_SIZE, IMG_SIZE))
    _, buffer = cv2.imencode('.png', viz_img)
    return base64.b64encode(buffer).decode('utf-8')


def build_pytorch_tensor(enhanced_img: np.ndarray) -> np.ndarray:
    """Prepares the final image as an normalized PyTorch tensor ready for ViT input"""
    # 1. Convert back to 3-channel RGB for the ViT backbone
    enhanced_rgb = cv2.cvtColor(enhanced_img, cv2.COLOR_GRAY2RGB)
    
    # 2. Resize cropped region back to model's expected input dimensions
    final_img = cv2.resize(enhanced_rgb, (IMG_SIZE, IMG_SIZE))
    
    # 3. Convert to PIL and apply standard ImageNet normalizations
    pil_img = Image.fromarray(final_img)
    transform = transforms.Compose([
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    return transform(pil_img).unsqueeze(0)  # Add batch dimension -> (1, 3, 224, 224)


def run_full_preprocessing_pipeline(image_bytes: bytes) -> tuple:
    """Runs the complete image preprocessing pipeline and returns the model tensor and base64 visualization"""
    # Step 1: Read and standard resize
    resized_img = load_and_resize_image(image_bytes)
    
    # Step 2: Crop joint space (75:175)
    cropped_img = crop_joint_space(resized_img)
    
    # Step 3: Convert to grayscale and apply CLAHE
    enhanced_img = apply_contrast_enhancement(cropped_img)
    
    # Step 4: Generate base64 visualization for the UI
    base64_viz = encode_visualization_base64(enhanced_img)
    
    # Step 5: Convert to normalized PyTorch tensor
    tensor_img = build_pytorch_tensor(enhanced_img)
    
    return tensor_img, base64_viz
