import pandas as pd
import numpy as np
import joblib
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report
from sklearn.preprocessing import RobustScaler
import sys

print("Loading dataset...")
try:
    df = pd.read_csv('data/creditcard.csv')
except FileNotFoundError:
    print("Error: data/creditcard.csv not found.")
    sys.exit(1)

print("Scaling features...")
# Scale Amount and Time to match model expectations
scaler = RobustScaler()
df['scaled_amount'] = scaler.fit_transform(df['Amount'].values.reshape(-1,1))
df['scaled_time'] = scaler.fit_transform(df['Time'].values.reshape(-1,1))

# Reorder columns as specified by the user: scaled_amount, scaled_time, V1-V28
feature_cols = ['scaled_amount', 'scaled_time'] + [f'V{i}' for i in range(1, 29)]

# Get a random sample of the dataset (e.g., 20%)
print("Taking a 20% random sample for evaluation...")
sample_df = df.sample(frac=0.2, random_state=42)

X_test = sample_df[feature_cols]
y_true = sample_df['Class']

print("Loading model...")
try:
    model = joblib.load('models/fraud_model.pkl')
except Exception as e:
    print(f"Error loading model: {e}")
    sys.exit(1)

print("Running predictions with 0.85 threshold...")
# Calculate probabilities and apply 0.85 threshold
if hasattr(model, 'predict_proba'):
    y_probs = model.predict_proba(X_test)[:, 1]
    y_pred = (y_probs >= 0.85).astype(int)
else:
    print("Model does not have predict_proba, falling back to standard predict...")
    y_pred = model.predict(X_test)

# Calculate metrics
accuracy = accuracy_score(y_true, y_pred)
precision = precision_score(y_true, y_pred, zero_division=0)
recall = recall_score(y_true, y_pred, zero_division=0)
f1 = f1_score(y_true, y_pred, zero_division=0)

print("\n" + "="*40)
print("             TEST RESULTS")
print("="*40)
print(f"Data Points Tested: {len(X_test)}")
print(f"True Fraud Cases:   {sum(y_true)}")
print(f"Predicted Fraud:    {sum(y_pred)}")
print("-" * 40)
print(f"Accuracy:  {accuracy:.4f} ({(accuracy*100):.2f}%)")
print(f"Precision: {precision:.4f} ({(precision*100):.2f}%)")
print(f"Recall:    {recall:.4f} ({(recall*100):.2f}%)")
print(f"F1 Score:  {f1:.4f} ({(f1*100):.2f}%)")
print("="*40)

print("\nDetailed Classification Report:")
print(classification_report(y_true, y_pred, target_names=['Normal (0)', 'Fraud (1)'], zero_division=0))
