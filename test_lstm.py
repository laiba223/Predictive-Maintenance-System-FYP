from train_lstm import load_model, preprocess_data

# ✅ Load the trained LSTM model
model = load_model()

# ✅ Example sensor data (total_current, therm_temp, vibration)
sample_data = [
    [50, 36, 120],  # Example fault condition
    [30, 28, 5],    # Example normal condition
]

# ✅ Preprocess input data
input_tensor = preprocess_data(sample_data)

# ✅ Run prediction
with torch.no_grad():
    prediction = model(input_tensor).item()  # Get single value
    fault_status = "FAULTY" if prediction > 0.5 else "NOT_FAULTY"

print(f" Prediction: {prediction:.4f} ({fault_status})")
