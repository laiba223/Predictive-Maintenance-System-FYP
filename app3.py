import json
import threading
import numpy as np
from collections import deque
from confluent_kafka import Consumer, KafkaException
import tensorflow as tf
from tensorflow.keras.models import load_model

#  Kafka Configuration
consumer = Consumer({
    'bootstrap.servers': 'localhost:9092',
    'group.id': 'anomaly_detection_group',
    'auto.offset.reset': 'earliest'  #  Get messages from the beginning
})

topic = "real-time-sensor-data"
consumer.subscribe([topic])

#  Load Pre-Trained LSTM Model
model_path = "lstm_anomaly_model.h5"
model = load_model(model_path)

#  Define Features and Buffer for Real-Time Predictions
features = ["CT1", "CT2", "CT3", "CT_Avg", "total_current", "vibration", "therm_temp"]
time_steps = 10  # Look at last 10 seconds for anomaly prediction
data_buffer = deque(maxlen=time_steps)

#  Function to Make Predictions
def predict_anomaly():
    if len(data_buffer) == time_steps:
        X_input = np.array(data_buffer).reshape(1, time_steps, len(features))
        prediction = model.predict(X_input)
        anomaly_status = "Anomalous" if prediction[0][0] > 0.5 else "Normal"
        return {"predicted_anomaly": anomaly_status}
    return {"predicted_anomaly": "Waiting for more data"}

#  Kafka Consumer Loop
def consume_stream():
    print(" Kafka Consumer Started... Listening for messages.")
    
    while True:
        msg = consumer.poll(1.0)
        if msg is None:
            continue  # No message received, keep waiting
        if msg.error():
            print(f" Kafka error: {msg.error()}")
            continue

        try:
            #  Decode and process message
            data = json.loads(msg.value().decode('utf-8'))
            print(f" Received: {data}")

            if all(feature in data for feature in features):
                sensor_values = [data[feature] for feature in features]
                data_buffer.append(sensor_values)

                #  Predict anomaly
                result = predict_anomaly()
                print(f" Prediction: {result}")

        except json.JSONDecodeError as e:
            print(f" JSON Decode Error: {e}")

#  Run Kafka Consumer in a Separate Thread
thread = threading.Thread(target=consume_stream, daemon=True)
thread.start()
