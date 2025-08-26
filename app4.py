import sqlite3
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from confluent_kafka import Consumer
import threading

app = Flask(__name__)
CORS(app)

# Initialize SQLite Database for Storing Alerts
conn = sqlite3.connect("alerts.db", check_same_thread=False)
cursor = conn.cursor()
cursor.execute("""
    CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT,
        machine TEXT,
        message TEXT
    )
""")
conn.commit()

#  Kafka Consumer for Listening to Fault Alerts
def kafka_consumer():
    consumer = Consumer({
        'bootstrap.servers': 'localhost:9092',
        'group.id': 'alert_group',
        'auto.offset.reset': 'earliest'
    })
    consumer.subscribe(["fault-alerts"])

    while True:
        msg = consumer.poll(1.0)
        if msg is None:
            continue
        if msg.error():
            print(f"Kafka Error: {msg.error()}")
            continue

        alert_data = json.loads(msg.value().decode("utf-8"))
        print(f" Alert Received: {alert_data}")

        # Save to Database
        cursor.execute("INSERT INTO alerts (timestamp, machine, message) VALUES (?, ?, ?)",
                       (alert_data["timestamp"], alert_data["machine"], alert_data["message"]))
        conn.commit()

#  Run Kafka Consumer in a Separate Thread
thread = threading.Thread(target=kafka_consumer, daemon=True)
thread.start()

#  API Endpoint to Fetch Alerts
@app.route("/alerts", methods=["GET"])
def get_alerts():
    cursor.execute("SELECT * FROM alerts ORDER BY timestamp DESC")
    alerts = [{"id": row[0], "timestamp": row[1], "machine": row[2], "message": row[3]} for row in cursor.fetchall()]
    return jsonify(alerts)

if __name__ == "__main__":
    app.run(debug=True, port=9000)
