import json
import time
import pandas as pd
from collections import defaultdict, deque
from confluent_kafka import Consumer
from flask import Flask, jsonify, send_file
from flask_cors import CORS
from datetime import timedelta
from dateutil import parser  #  Use dateutil for timezone parsing

#  Flask API Setup
app = Flask(__name__)
CORS(app)

#  Kafka Consumer Configuration
consumer = Consumer({
    'bootstrap.servers': 'localhost:9092',
    'group.id': 'alert_group',
    'auto.offset.reset': 'earliest'
})
topic = "real-time-machine-data"
consumer.subscribe([topic])

#  Store alerts & upcoming data buffer
alert_logs = []
future_data = defaultdict(deque)  # Stores next 10-sec data per machine

def predict_future_faults(machine_id, current_timestamp):
    """
    Predict if the machine will become faulty based on past & next 10 seconds of data.
    """
    if machine_id not in future_data or not future_data[machine_id]:
        return False  # No future data available

    #  Parse timestamps correctly (handles timezones)
    current_time = parser.parse(current_timestamp)

    #  Extract both past & future values (Next 10 sec & Last 5 sec)
    all_values = [row for row in future_data[machine_id] if abs(parser.parse(row["created_at"]) - current_time) <= timedelta(seconds=10)]

    #  Debugging: Print future values to check if data exists
    print(f" Future Data for {machine_id}: {all_values}")

    # Ensure we have at least 2 future readings before checking faults
    if len(all_values) < 2:
        print(f" Not enough data for {machine_id}. Skipping prediction.")
        return False

    #  Predict Fault Conditions (Based on Your Dataset)
    for row in all_values:
        #  If fault_status is "FAULTY", trigger alert immediately
        if row.get("fault_status") == "FAULTY":
            return True
        
        #  If total_current > 35, or (therm_temp > 30 and vibration > 0), predict fault
        if float(row["total_current"]) > 35 or (float(row["therm_temp"]) > 30 and float(row["vibration"]) > 0):
            return True  # Machine is predicted to be faulty

    return False  #  No fault detected if none of the conditions match

@app.route('/alerts', methods=['GET'])
def get_alerts():
    """Returns all collected alerts."""
    return jsonify(alert_logs)

def consume_alerts():
    """
    Kafka Consumer that listens to machine data and predicts future faults.
    """
    print(" Listening for alerts from Kafka...")

    while True:
        msg = consumer.poll(1.0)
        if msg is None:
            continue
        if msg.error():
            print(f" Kafka error: {msg.error()}")
            continue

        # Decode Kafka message
        data = json.loads(msg.value().decode('utf-8'))

        # Log received data for debugging
        print(f" Received Data: {data}")  

        machine_id = data["machineId"]
        timestamp = data["created_at"]

        #  Store this data FIRST in the future buffer
        future_data[machine_id].append(data)

        # Remove outdated future values (older than 10 sec)
        while future_data[machine_id] and parser.parse(future_data[machine_id][0]["created_at"]) < parser.parse(timestamp) - timedelta(seconds=10):
            future_data[machine_id].popleft()

        # Check for future faults
        if predict_future_faults(machine_id, timestamp):
            alert = {
                "timestamp": data["created_at"],
                "machine": machine_id,
                "message": f" Predicted Fault in {machine_id} (next 10 sec)!",
                "details": data
            }
            alert_logs.append(alert)
            print(f"Predictive Fault Alert: {alert}")
@app.route('/machine-health', methods=['GET'])
def get_machine_health():
    """
    Calculates the machine health percentage based on the alerts.
    """
    total_machines = set()
    alert_counts = defaultdict(int)

    for alert in alert_logs:
        machine = alert["machine"]
        total_machines.add(machine)
        alert_counts[machine] += 1

    health_data = []
    for machine in total_machines:
        total_alerts = alert_counts[machine]
        # Simplified health score: fewer alerts = healthier machine
        health_score = max(0, 100 - total_alerts * 5)
        status = "Good" if health_score >= 80 else ("Moderate" if health_score >= 50 else "Critical")
        health_data.append({
            "machine": machine,
            "health_score": health_score,
            "status": status
        })

    return jsonify(health_data)

#  Add CSV Download Function
@app.route('/download_fault_report', methods=['GET'])
def download_fault_report():
    if not alert_logs:
        return jsonify({"error": "No alerts available for download"}), 400

    df = pd.DataFrame(alert_logs)
    csv_file_path = "fault_report.csv"
    df.to_csv(csv_file_path, index=False)

    return send_file(csv_file_path, as_attachment=True)

if __name__ == '__main__':
    from threading import Thread
    #  Run Kafka Consumer in a separate thread
    Thread(target=consume_alerts, daemon=True).start()
    #  Start Flask API
    app.run(debug=True, port=9001)
