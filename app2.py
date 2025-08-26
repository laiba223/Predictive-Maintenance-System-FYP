import csv
import json
import time
from confluent_kafka import Producer

# ✅ Kafka Producer Configuration
producer = Producer({'bootstrap.servers': 'localhost:9092'})
topic = "real-time-machine-data"

# ✅ Function to Read CSV and Stream Data
def stream_csv_to_kafka(filename):
    with open(filename, mode="r", encoding="utf-8") as file:
        reader = csv.DictReader(file)  # Read CSV as a dictionary

        for row in reader:
            # Convert numerical fields to float/int where necessary
            for key in ["CT1", "CT2", "CT3", "CT_Avg", "total_current", "state_duration", "vibration", "therm_temp"]:
                row[key] = float(row[key]) if "." in row[key] else int(row[key])

            # ✅ Include "source" field so the consumer knows the dataset origin
            row["source"] = "Joyland-FlyingCarpet"

            # ✅ Send data to Kafka
            producer.produce(topic, json.dumps(row))
            producer.flush()
            print(f" Sent to Kafka: {row}")

            time.sleep(5)  #  Simulate real-time streaming with a 5-sec delay

if __name__ == "__main__":
    print(" Streaming Joyland-FlyingCarpet.csv to Kafka...")
    stream_csv_to_kafka("Joyland-FlyingCarpet.csv")
