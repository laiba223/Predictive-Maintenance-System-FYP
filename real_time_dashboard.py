import requests
import dash
from dash import dcc, html
from dash.dependencies import Input, Output
import pandas as pd
from plotly.subplots import make_subplots
import plotly.graph_objects as go

#  Dash App Setup
app = dash.Dash(__name__)

#  API Endpoint
REAL_TIME_API = "http://127.0.0.1:9001/alerts"

# Layout
app.layout = html.Div(
    style={"width": "100%", "height": "100vh", "padding": "20px"},
    children=[
        html.H1("Real-Time Machine Data Dashboard", style={"textAlign": "center"}),

        html.Div([
            html.H4("📡 Streaming Machine Data", style={"textAlign": "center"}),
            dcc.Interval(id="update-data", interval=5000, n_intervals=0),
            dcc.Graph(id="live-machine-graph", style={"width": "100%", "height": "80vh"})
        ])
    ]
)

#  Callback to update graph
@app.callback(
    Output("live-machine-graph", "figure"),
    Input("update-data", "n_intervals")
)
def update_graph(_):
    try:
        res = requests.get(REAL_TIME_API)
        data = res.json()

        if not data:
            return go.Figure().update_layout(title="Waiting for real-time machine data...")

        df = pd.DataFrame([{
            "timestamp": d["timestamp"],
            "machine": d["machine"],
            "total_current": d["details"]["total_current"],
            "vibration": d["details"]["vibration"],
            "therm_temp": d["details"]["therm_temp"]
        } for d in data])

        df["timestamp"] = pd.to_datetime(df["timestamp"])

        fig = make_subplots(specs=[[{"secondary_y": True}]])

        fig.add_trace(go.Scatter(
            x=df["timestamp"],
            y=df["total_current"],
            mode='lines+markers',
            name="Total Current",
            line=dict(color="blue")
        ), secondary_y=False)

        fig.add_trace(go.Scatter(
            x=df["timestamp"],
            y=df["vibration"],
            mode='lines+markers',
            name="Vibration",
            line=dict(color="red")
        ), secondary_y=True)

        fig.add_trace(go.Scatter(
            x=df["timestamp"],
            y=df["therm_temp"],
            mode='lines+markers',
            name="Therm Temp",
            line=dict(color="green")
        ), secondary_y=True)

        fig.update_layout(
            title="Live Machine Stream - Current, Vibration, Temp",
            xaxis_title="Time",
            legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="center", x=0.5),
            height=600,
            margin=dict(l=40, r=40, t=60, b=60),
            plot_bgcolor="#f8f9fa",
        )

        fig.update_yaxes(title_text="Total Current (A)", secondary_y=False)
        fig.update_yaxes(title_text="Vibration / Temp", secondary_y=True)

        return fig

    except Exception as e:
        print(" Error fetching or plotting:", e)
        return go.Figure().update_layout(title="Error fetching data")

#  Run
if __name__ == "__main__":
    app.run(debug=True, port=9003)

