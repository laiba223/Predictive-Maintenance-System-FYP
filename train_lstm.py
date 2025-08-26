import torch
import torch.nn as nn
import torch.optim as optim
import numpy as np
import pandas as pd
from torch.utils.data import DataLoader, TensorDataset
from sklearn.preprocessing import MinMaxScaler

# ✅ Define LSTM Model
class FaultPredictor(nn.Module):
    def __init__(self, input_size, hidden_size, num_layers, output_size):
        super(FaultPredictor, self).__init__()
        self.lstm = nn.LSTM(input_size, hidden_size, num_layers, batch_first=True)
        self.fc = nn.Linear(hidden_size, output_size)

    def forward(self, x):
        lstm_out, _ = self.lstm(x)
        return self.fc(lstm_out[:, -1, :])  # Get last LSTM output

# ✅ Function to Load Pretrained Model
def load_model(model_path="lstm_fault_model.pth"):
    input_size = 3  # total_current, therm_temp, vibration
    hidden_size = 64
    num_layers = 2
    output_size = 1  # Binary classification (FAULTY / NOT_FAULTY)

    model = FaultPredictor(input_size, hidden_size, num_layers, output_size)
    model.load_state_dict(torch.load(model_path, map_location=torch.device('cpu')))  # Ensure compatibility
    model.eval()  # Set model to evaluation mode
    return model

# ✅ Preprocess Data for LSTM
def preprocess_data(sensor_data):
    """Normalize data and convert to tensor for LSTM."""
    df = pd.DataFrame(sensor_data, columns=["total_current", "therm_temp", "vibration"])
    
    scaler = MinMaxScaler()
    scaled_data = scaler.fit_transform(df)  # Normalize data
    
    input_tensor = torch.tensor(scaled_data, dtype=torch.float32).unsqueeze(0)  # Add batch dimension
    return input_tensor

# ✅ Train LSTM Model (Only When Script is Run Directly)
def train_model():
    print("🚀 Training LSTM Model...")

    # ✅ Load dataset
    df = pd.read_csv("Joyland-FlyingCarpet.csv")

    # ✅ Select relevant features
    features = ["total_current", "therm_temp", "vibration"]
    target = "fault_status"

    # ✅ Convert "fault_status" to binary labels (0 = NOT_FAULTY, 1 = FAULTY)
    df[target] = df[target].apply(lambda x: 1 if x == "FAULTY" else 0)

    # ✅ Normalize data
    scaler = MinMaxScaler()
    scaled_data = scaler.fit_transform(df[features])

    # ✅ Prepare sequences for LSTM (Sliding Window)
    def create_sequences(data, labels, seq_length=10):
        sequences = []
        for i in range(len(data) - seq_length):
            sequences.append((data[i : i + seq_length], labels[i + seq_length]))
        return sequences

    # ✅ Create sequences (10 time steps)
    seq_length = 10
    sequences = create_sequences(scaled_data, df[target].values, seq_length)

    # ✅ Split into training and testing sets
    train_size = int(len(sequences) * 0.8)
    train_data, test_data = sequences[:train_size], sequences[train_size:]

    # ✅ Convert to PyTorch tensors
    X_train = torch.tensor(np.array([seq[0] for seq in train_data]), dtype=torch.float32)
    y_train = torch.tensor(np.array([seq[1] for seq in train_data]), dtype=torch.float32).unsqueeze(1)
    X_test = torch.tensor(np.array([seq[0] for seq in test_data]), dtype=torch.float32)
    y_test = torch.tensor(np.array([seq[1] for seq in test_data]), dtype=torch.float32).unsqueeze(1)

    # ✅ Use DataLoader to Reduce Memory Usage
    batch_size = 32  # ✅ Reduce batch size if memory issue persists
    train_dataset = TensorDataset(X_train, y_train)
    test_dataset = TensorDataset(X_test, y_test)
    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
    test_loader = DataLoader(test_dataset, batch_size=batch_size, shuffle=False)

    # ✅ Initialize LSTM Model
    input_size = len(features)
    hidden_size = 64
    num_layers = 2
    output_size = 1  # Binary Classification

    model = FaultPredictor(input_size, hidden_size, num_layers, output_size)

    # ✅ Loss and Optimizer
    criterion = nn.BCEWithLogitsLoss()
    optimizer = optim.Adam(model.parameters(), lr=0.001)

    # ✅ Train LSTM Model with DataLoader
    epochs = 10
    for epoch in range(epochs):
        model.train()
        total_loss = 0
        for batch_X, batch_y in train_loader:
            optimizer.zero_grad()
            outputs = model(batch_X)
            loss = criterion(outputs, batch_y)
            loss.backward()
            optimizer.step()
            total_loss += loss.item()

        print(f"Epoch [{epoch+1}/{epochs}], Loss: {total_loss/len(train_loader):.4f}")

    # ✅ Save the trained model
    torch.save(model.state_dict(), "lstm_fault_model.pth")
    print("✅ LSTM Model Trained and Saved as 'lstm_fault_model.pth'")

# ✅ Only Run Training When Executed Directly
if __name__ == "__main__":
    train_model()
