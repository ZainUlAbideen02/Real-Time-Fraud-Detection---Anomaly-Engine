from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import pandas as pd
import numpy as np
import os

# --- Model Loading ---
MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'models', 'fraud_model.pkl')
ml_model = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global ml_model
    # Load the machine learning model
    try:
        if os.path.exists(MODEL_PATH):
            ml_model = joblib.load(MODEL_PATH)
            print(f"Model loaded successfully from {MODEL_PATH}")
        else:
            print(f"Warning: Model file not found at {MODEL_PATH}. Prediction will fail.")
    except Exception as e:
        print(f"Error loading model: {e}")
    
    yield
    
    # Clean up
    ml_model = None

app = FastAPI(
    title="Fraud Detection API",
    description="API for real-time fraud detection using a machine learning model.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Schemas ---
class Transaction(BaseModel):
    scaled_amount: float = Field(..., description="The scaled transaction amount")
    scaled_time: float = Field(..., description="The scaled transaction time")
    v_features: list[float] = Field(..., min_length=28, max_length=28, description="The 28 PCA-transformed features (V1 to V28)")

class PredictionResponse(BaseModel):
    is_fraud: bool
    confidence_score: float
    recommendation: str

# --- Endpoints ---
@app.post("/predict", response_model=PredictionResponse)
def predict_fraud(transaction: Transaction):
    if ml_model is None:
        raise HTTPException(status_code=503, detail="Model is not loaded or unavailable.")
    
    # Prepare data for prediction
    # Feature order: scaled_amount, scaled_time, V1-V28
    features = [transaction.scaled_amount, transaction.scaled_time] + transaction.v_features
    feature_names = ['scaled_amount', 'scaled_time'] + [f'V{i}' for i in range(1, 29)]
    feature_df = pd.DataFrame([features], columns=feature_names) # Create a DataFrame with a single row
    
    try:
        # Get probability of fraud (class 1)
        # We assume the model has a predict_proba method (like typical sklearn/xgboost models)
        if hasattr(ml_model, "predict_proba"):
            probabilities = ml_model.predict_proba(feature_df)
            fraud_prob = float(probabilities[0][1])
        else:
            # Fallback if no predict_proba, assume it just returns 0 or 1
            prediction = ml_model.predict(feature_df)
            fraud_prob = float(prediction[0])
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

    # Determine fraud based on threshold 0.85
    fraud_threshold = 0.85
    is_fraud = fraud_prob >= fraud_threshold
    
    # Generate recommendation
    if is_fraud:
        recommendation = "CRITICAL: High probability of fraud detected. Block transaction immediately and flag account for review."
    elif fraud_prob >= 0.5:
        recommendation = "WARNING: Suspicious activity detected. Require additional verification before processing."
    else:
        recommendation = "SAFE: Transaction appears normal. Proceed with processing."

    return PredictionResponse(
        is_fraud=is_fraud,
        confidence_score=fraud_prob,
        recommendation=recommendation
    )

@app.get("/health")
def health_check():
    return {"status": "healthy", "model_loaded": ml_model is not None}
