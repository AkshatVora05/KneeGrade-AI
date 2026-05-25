import os
import torch
import torch.nn as nn
import timm
from app.config import MODEL_NAME, NUM_CLASSES, CLASS_MAP, MODEL_PATH
from app.services.image_processor import run_full_preprocessing_pipeline

class KneeOAModel(nn.Module):
    """Wrapper for Vision Transformer models matching training architecture"""
    def __init__(self, model_name=MODEL_NAME, num_classes=NUM_CLASSES, pretrained=False):
        super(KneeOAModel, self).__init__()
        
        # Load backbone
        self.backbone = timm.create_model(
            model_name, 
            pretrained=pretrained, 
            num_classes=0  # Remove default classifier
        )
        
        self.feature_dim = self.backbone.num_features
        
        # Custom classifier matching training configurations
        self.classifier = nn.Sequential(
            nn.Dropout(0.3),
            nn.Linear(self.feature_dim, 512),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(512, num_classes)
        )

    def forward(self, x):
        features = self.backbone(x)
        return self.classifier(features)


# Global model state
model = None
device = torch.device('cpu')


def load_model(weights_path: str = MODEL_PATH):
    """Loads the model weights from disk onto CPU memory"""
    global model
    if model is not None:
        return model
        
    if not os.path.exists(weights_path):
        raise FileNotFoundError(f"Model weights file not found at: {weights_path}")
        
    print(f"Loading Knee OA Model weights from {weights_path}...")
    model = KneeOAModel(model_name=MODEL_NAME, num_classes=NUM_CLASSES, pretrained=False)
    
    checkpoint = torch.load(weights_path, map_location=device)
    if 'model_state_dict' in checkpoint:
        model.load_state_dict(checkpoint['model_state_dict'])
    else:
        model.load_state_dict(checkpoint)
        
    model.eval()
    print("Model loaded successfully into CPU RAM!")
    return model


def run_inference(image_bytes: bytes) -> dict:
    """Preprocesses the image, executes inference, and packages detailed outputs"""
    global model
    if model is None:
        raise RuntimeError("Classifier model is not loaded. Call load_model() first.")
        
    # 1. Run exact image processing pipeline
    tensor_img, preprocessed_base64 = run_full_preprocessing_pipeline(image_bytes)
    
    # 2. Run PyTorch forward pass (no gradients for faster CPU inference)
    with torch.no_grad():
        outputs = model(tensor_img)
        probabilities = torch.softmax(outputs, dim=1).squeeze(0)
        
    # 3. Extract predictions
    predicted_idx = torch.argmax(probabilities).item()
    confidence = probabilities[predicted_idx].item()
    
    class_info = CLASS_MAP[predicted_idx]
    
    return {
        "success": True,
        "grade": class_info["grade"],
        "severity": class_info["severity"],
        "description": class_info["description"],
        "confidence": round(confidence * 100, 2),
        "preprocessed_image": f"data:image/png;base64,{preprocessed_base64}",
        "probabilities": {
            CLASS_MAP[0]["grade"]: round(probabilities[0].item() * 100, 2),
            CLASS_MAP[1]["grade"]: round(probabilities[1].item() * 100, 2),
            CLASS_MAP[2]["grade"]: round(probabilities[2].item() * 100, 2),
        }
    }
