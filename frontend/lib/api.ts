import axios, { AxiosError } from "axios";

// 1. Interfaces for the API responses
export interface ClassMapDetails {
  grade: string;
  severity: string;
  description: string;
}

export interface PredictionResponse {
  success: boolean;
  grade: string;
  severity: string;
  description: string;
  confidence: number;
  preprocessed_image: string;
  probabilities: {
    [key: string]: number;
  };
}

export interface HealthResponse {
  status: string;
  model_status: string;
  model_path: string;
}


const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

// 2. Construct a safe Axios instance
export const secureApiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, //60 seconds of timeout
  headers: {
    "Accept": "application/json",
  },
});

// 3. API Service Wrappers
export const checkBackendHealth = async (): Promise<HealthResponse> => {
  try {
    const response = await secureApiClient.get<HealthResponse>("/api/health");
    return response.data;
  } catch (error) {
    const err = error as AxiosError;
    console.error("Backend healthcheck failed:", err.message);
    const data = err.response?.data as { detail?: string } | undefined;
    throw new Error(
      data?.detail || 
      "KneeOA Diagnostic Backend is currently unreachable. Please verify server status."
    );
  }
};

export const predictKneeOsteoarthritis = async (
  imageFile: File
): Promise<PredictionResponse> => {
  if (!imageFile) {
    throw new Error("No image file provided for analysis.");
  }
  
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
  if (!allowedTypes.includes(imageFile.type)) {
    throw new Error(`Unsupported file type: ${imageFile.type}. Supported formats: JPEG, PNG, WebP.`);
  }

  const maxBytes = 10 * 1024 * 1024; // 10MB limit
  if (imageFile.size > maxBytes) {
    throw new Error("File exceeds 10MB limit. Please upload a smaller radiograph.");
  }

  const formData = new FormData();
  formData.append("file", imageFile);

  try {
    const response = await secureApiClient.post<PredictionResponse>(
      "/api/predict",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  } catch (error) {
    const err = error as AxiosError;
    console.error("Inference prediction failed:", err.message);
    const data = err.response?.data as { detail?: string } | undefined;
    throw new Error(
      data?.detail || 
      "Failed to execute Knee OA classification. Ensure the image is a valid knee radiograph."
    );
  }
};
