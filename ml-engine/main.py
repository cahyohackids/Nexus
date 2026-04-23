import asyncio
import random
import time
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Nexus ML Anomaly Detection Engine")

class Telemetry(BaseModel):
    cpu: float
    memory: float
    latency: float

class AnomalyResult(BaseModel):
    is_anomaly: bool
    risk_score: float
    timestamp: float

@app.post("/analyze", response_model=AnomalyResult)
async def analyze_telemetry(data: Telemetry):
    # Simulasi perhitungan statistik deteksi anomali yang kompleks (contoh: Isolation Forest / Z-Score)
    risk_score = 0.0
    
    # Deteksi anomali berdasarkan threshold yang adaptif
    if data.cpu > 80.0:
        risk_score += (data.cpu - 80.0) * 0.04
    if data.memory > 85.0:
        risk_score += (data.memory - 85.0) * 0.03
    if data.latency > 300.0:
        risk_score += (data.latency - 300.0) * 0.002

    # Noise stokastik untuk mensimulasikan model probabilistik
    risk_score += random.uniform(0.0, 0.15)
    risk_score = min(risk_score, 1.0)
    
    # Threshold anomali dinamis
    is_anomaly = risk_score > 0.70
    
    # Simulasi latency inferensi model ML (~30ms - 80ms)
    await asyncio.sleep(random.uniform(0.03, 0.08))
    
    return AnomalyResult(
        is_anomaly=is_anomaly,
        risk_score=risk_score,
        timestamp=time.time()
    )

if __name__ == "__main__":
    import uvicorn
    # Menjalankan ASGI server yang sangat optimal
    uvicorn.run(app, host="0.0.0.0", port=8000)
