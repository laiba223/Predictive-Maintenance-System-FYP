import os
import pandas as pd
import numpy as np
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import tensorflow as tf
from tensorflow.keras.models import Sequential, load_model
from tensorflow.keras.layers import LSTM, Dense, Dropout
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import IsolationForest
from flask import Response
import time
import dash
from dash import dcc, html
from dash.dependencies import Input, Output
import dash_bootstrap_components as dbc
import plotly.express as px
import plotly.graph_objects as go

import tempfile
tempfile.tempdir = "D:/KafkaUploads/temp"
os.environ["TMPDIR"] = "D:/KafkaUploads/temp"

# ========== Flask Server Setup ==========
server = Flask(__name__)
CORS(server)
server.config['UPLOAD_FOLDER'] = 'D:/KafkaUploads/uploads'
server.config['PROCESSED_FOLDER'] = 'D:/KafkaUploads/processed'
server.config['MAX_CONTENT_LENGTH'] = 150 * 1024 * 1024  # 150MB

os.makedirs(server.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs(server.config['PROCESSED_FOLDER'], exist_ok=True)
os.makedirs(tempfile.tempdir, exist_ok=True)

# ========== Load Dataset ==========
dataset_path = "Joyland-FlyingCarpet.csv"
df = pd.read_csv(dataset_path)
df['created_at'] = pd.to_datetime(df['created_at'])
df['date'] = df['created_at'].dt.date
features = ['CT1', 'CT2', 'CT3', 'CT_Avg', 'total_current', 'vibration', 'therm_temp']
df.dropna(inplace=True)

scaler = StandardScaler()
scaled_features = scaler.fit_transform(df[features])

iso_forest = IsolationForest(contamination=0.05, random_state=42)
df['anomaly_score'] = iso_forest.fit_predict(scaled_features)
df['anomaly'] = df['anomaly_score'].apply(lambda x: 'Anomalous' if x == -1 else 'Normal')

# ========== Dash App Layout ==========
app = dash.Dash(__name__, server=server, routes_pathname_prefix="/dashboard/", external_stylesheets=[dbc.themes.LUX])

total_anomalies = df[df['anomaly'] == 'Anomalous'].shape[0]
total_records = df.shape[0]
anomaly_rate = (total_anomalies / total_records) * 100

app.layout = dbc.Container([
    html.H1("Anomaly Detection Dashboard", className="text-center my-4"),
    dbc.Row([
        dbc.Col(dbc.Card([dbc.CardHeader("Total Records"), dbc.CardBody(html.H5(f"{total_records}"))], color="primary", inverse=True), width=4),
        dbc.Col(dbc.Card([dbc.CardHeader("Total Anomalies"), dbc.CardBody(html.H5(f"{total_anomalies}"))], color="danger", inverse=True), width=4),
        dbc.Col(dbc.Card([dbc.CardHeader("Anomaly Rate"), dbc.CardBody(html.H5(f"{anomaly_rate:.2f}%"))], color="warning", inverse=True), width=4),
    ], className="mb-4"),
    dbc.Row([
        dbc.Col(dcc.DatePickerRange(
            id='date-picker',
            start_date=df['created_at'].min(),
            end_date=df['created_at'].max(),
            display_format='YYYY-MM-DD'
        ), width=6),
        dbc.Col(dcc.Dropdown(
            id='feature-dropdown',
            options=[{'label': feature, 'value': feature} for feature in features],
            value='vibration',
            placeholder="Select a feature",
        ), width=6)
    ], className="mb-4"),
    dbc.Row([dbc.Col(dcc.Graph(id='anomaly-graph'), width=12)], className="mb-4"),
    dbc.Row([
        dbc.Col(dcc.Graph(id='bar-chart'), width=6),
        dbc.Col(dcc.Graph(id='pie-chart'), width=6),
    ]),
    dbc.Row([dbc.Col(dcc.Graph(id='time-series-graph'), width=12)])
], fluid=True)

def make_anomaly_fig(filtered_df, feature):
    fig = go.Figure()
    for label, color in zip(['Normal', 'Anomalous'], ['blue', 'red']):
        subset = filtered_df[filtered_df['anomaly'] == label].copy()
        
        # Add slight jitter to y-axis to spread overlapping points
        jittered_y = subset[feature] + np.random.uniform(-0.5, 0.5, size=len(subset))
        
        fig.add_trace(go.Scattergl(
            x=subset['created_at'],
            y=jittered_y,
            mode='markers',
            marker=dict(size=6, color=color, opacity=0.5),
            name=label
        ))
    
    fig.update_layout(
        title=f"Anomaly Detection for {feature}",
        xaxis_title='Timestamp',
        yaxis_title=feature,
        height=500,
        hovermode="closest"
    )
    return fig

@app.callback(
    [Output('anomaly-graph', 'figure'),
     Output('bar-chart', 'figure'),
     Output('pie-chart', 'figure'),
     Output('time-series-graph', 'figure')],
    [Input('date-picker', 'start_date'),
     Input('date-picker', 'end_date'),
     Input('feature-dropdown', 'value')]
)
def update_graphs(start_date, end_date, feature):
    filtered_df = df[(df['created_at'] >= start_date) & (df['created_at'] <= end_date)].copy()
    anomaly_fig = make_anomaly_fig(filtered_df, feature)
    bar_data = filtered_df.groupby('date')['anomaly'].value_counts().unstack(fill_value=0).reset_index()
    bar_chart = px.bar(bar_data, x='date', y='Anomalous', title="Daily Anomalies")
    pie_chart = px.pie(filtered_df, names='anomaly', title="Anomaly Proportion", color='anomaly',
                       color_discrete_map={'Normal': 'green', 'Anomalous': 'red'})
    time_series_fig = px.line(filtered_df, x='created_at', y=feature, title=f"Time Series of {feature}")
    return anomaly_fig, bar_chart, pie_chart, time_series_fig

# ========== Flask Routes ==========
preprocessed_datasets = {}

@server.route("/upload", methods=["POST"])
def upload_file():
    try:
        file = request.files["file"]
        filename = file.filename
        save_path = os.path.join(server.config['UPLOAD_FOLDER'], filename)
        file.save(save_path)
        df = pd.read_csv(save_path)
        return jsonify({"message": "File uploaded successfully", "headers": df.columns.tolist(), "filename": filename})
    except Exception as e:
        return jsonify({"message": f"Upload error: {str(e)}"}), 500

@server.route("/update_headers", methods=["POST"])
def update_headers():
    data = request.json
    return jsonify({"message": "Headers updated successfully", "new_headers": data.get("new_headers")})

@server.route("/apply-preprocessing", methods=["POST"])
def apply_preprocessing():
    try:
        data = request.json
        filename = data.get("filename")
        steps = data.get("steps")
        file_path = os.path.join(server.config['UPLOAD_FOLDER'], filename)
        df = pd.read_csv(file_path)

        if "Remove Null Values" in steps:
            df.dropna(inplace=True)
        if "Normalize Data" in steps:
            scaler = StandardScaler()
            df[df.select_dtypes(include=['float64', 'int64']).columns] = scaler.fit_transform(
                df.select_dtypes(include=['float64', 'int64']))
        if "Handle Missing Data" in steps:
            df.fillna(df.mean(numeric_only=True), inplace=True)
        if "Feature Scaling" in steps:
            df[df.columns] = (df - df.min()) / (df.max() - df.min())
        if "Outlier Removal" in steps:
            iso_forest = IsolationForest(contamination=0.05, random_state=42)
            numeric_df = df.select_dtypes(include=['float64', 'int64'])
            df["anomaly"] = iso_forest.fit_predict(numeric_df)
            df = df[df["anomaly"] == 1].drop(columns=["anomaly"])
        if "Categorical Encoding" in steps:
            df = pd.get_dummies(df, drop_first=True)

        preprocessed_datasets[filename] = df
        return jsonify({"message": "Preprocessing applied successfully!", "rows": len(df), "columns": df.shape[1]})
    except Exception as e:
        return jsonify({"message": f"Error applying preprocessing: {str(e)}"}), 500

@server.route("/preview_preprocessed", methods=["GET"])
def preview_preprocessed():
    filename = request.args.get("filename")
    if filename not in preprocessed_datasets:
        return jsonify({"message": "Preprocessed data not found"}), 404
    return jsonify(preprocessed_datasets[filename].head(5).to_dict(orient="records"))

@server.route("/download_preprocessed", methods=["GET"])
def download_preprocessed():
    filename = request.args.get("filename")
    if filename not in preprocessed_datasets:
        return jsonify({"message": "Preprocessed data not found"}), 404
    output_path = os.path.join(server.config['PROCESSED_FOLDER'], f"{filename}_processed.csv")
    preprocessed_datasets[filename].to_csv(output_path, index=False)
    return send_file(output_path, as_attachment=True)

@server.route("/train-model", methods=["POST"])
def train_model():
    try:
        data = request.json
        filename = data.get("filename")
        file_path = os.path.join(server.config['UPLOAD_FOLDER'], filename)
        df = pd.read_csv(file_path)
        df.dropna(inplace=True)
        features = df.select_dtypes(include=['float64', 'int64']).columns.tolist()
        scaler = StandardScaler()
        scaled_features = scaler.fit_transform(df[features])
        iso_forest = IsolationForest(contamination=0.05, random_state=42)
        df['anomaly_score'] = iso_forest.fit_predict(scaled_features)
        df['anomaly'] = df['anomaly_score'].apply(lambda x: 1 if x == -1 else 0)

        def create_sequences(data, labels, time_steps=5):
            Xs, ys = [], []
            for i in range(len(data) - time_steps):
                Xs.append(data[i:i + time_steps])
                ys.append(labels[i + time_steps])
            return np.array(Xs), np.array(ys)

        time_steps = 5
        X, y = create_sequences(df[features].values, df['anomaly'].values, time_steps)
        train_size = int(0.8 * len(X))
        X_train, y_train = X[:train_size], y[:train_size]
        X_test, y_test = X[train_size:], y[train_size:]

        model = Sequential([
            LSTM(64, return_sequences=True, input_shape=(X_train.shape[1], X_train.shape[2])),
            Dropout(0.2),
            LSTM(32, return_sequences=False),
            Dropout(0.2),
            Dense(1, activation='sigmoid')
        ])
        model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
        model.fit(X_train, y_train, epochs=5, batch_size=64, validation_data=(X_test, y_test), verbose=1)

        model_path = os.path.join(server.config['PROCESSED_FOLDER'], f"{filename}_model.h5")
        model.save(model_path)

        predictions = model.predict(X_test)
        results_df = pd.DataFrame(predictions, columns=["predicted_anomaly"])
        output_path = os.path.join(server.config['PROCESSED_FOLDER'], f"{filename}_output.csv")
        results_df.to_csv(output_path, index=False)

        return jsonify({"message": f"{filename} trained and saved successfully!"})
    except Exception as e:
        return jsonify({"message": f"Training failed: {str(e)}"}), 500

@server.route("/download_trained_output", methods=["GET"])
def download_trained_output():
    filename = request.args.get("filename")
    output_path = os.path.join(server.config['PROCESSED_FOLDER'], f"{filename}_output.csv")
    if not os.path.exists(output_path):
        return jsonify({"message": "Trained output not found"}), 404
    return send_file(output_path, as_attachment=True)

@server.route('/train-progress', methods=["GET"])
def train_progress():
    def generate():
        for epoch in range(1, 6):  # Simulate 5 epochs
            yield f"data: {epoch*20}\n\n"  # Send 20%, 40%, ..., 100%
            time.sleep(1)  # Simulate training time per epoch
        yield f"data: done\n\n"
    return Response(generate(), mimetype='text/event-stream')

@server.route("/find-anomalies", methods=["POST"])
def find_anomalies():
    try:
        uploaded_file = request.files["file"]
        df = pd.read_csv(uploaded_file)

        if "predicted_anomaly" not in df.columns:
            return jsonify({"message": "File does not contain predicted_anomaly column"}), 400

        # Lower threshold for demo purposes
        df['anomaly'] = df['predicted_anomaly'].apply(lambda x: "Anomalous" if x > 0.1 else "Normal")

        total = len(df)
        anomalies = df['anomaly'].value_counts().get("Anomalous", 0)
        percent = "{:.2f}".format((anomalies / total) * 100)


        result_path = os.path.join(server.config["PROCESSED_FOLDER"], "inference_results.csv")
        df.to_csv(result_path, index=False)

        return jsonify({
    "message": "Anomalies detected successfully",
    "total_records": int(total),
    "anomalies": int(anomalies),
    "rate": percent,  # already formatted
    "download_link": "/download_anomaly_result"
})



    except Exception as e:
        print("Find Anomalies Error:", str(e))
        return jsonify({"message": f"Server error: {str(e)}"}), 500



@server.route("/download_anomaly_result", methods=["GET"])
def download_anomaly_result():
    path = os.path.join(server.config["PROCESSED_FOLDER"], "anomaly_result.csv")
    return send_file(path, as_attachment=True)


# ========== Run Server ==========
if __name__ == "__main__":
    app.run(debug=True, port=9002, host="0.0.0.0")
