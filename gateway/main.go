package main

import (
	"bytes"
	"encoding/json"
	"log"
	"math/rand"
	"net/http"
	"time"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true // Allow cross-origin for dashboard
	},
}

// Telemetry merepresentasikan raw data sistem
type Telemetry struct {
	CPU     float64 `json:"cpu"`
	Memory  float64 `json:"memory"`
	Latency float64 `json:"latency"`
}

// MLResponse menerima hasil analisa anomali dari Python Service
type MLResponse struct {
	IsAnomaly bool    `json:"is_anomaly"`
	RiskScore float64 `json:"risk_score"`
	Timestamp float64 `json:"timestamp"`
}

// DashboardUpdate adalah agregasi data yang dikirim ke Frontend
type DashboardUpdate struct {
	Metrics  Telemetry  `json:"metrics"`
	Analysis MLResponse `json:"analysis"`
}

func generateMetrics() Telemetry {
	cpu := 30.0 + rand.Float64()*40.0
	mem := 45.0 + rand.Float64()*30.0
	lat := 50.0 + rand.Float64()*100.0

	// 10% probabilitas sistem mengalami "spike" (lonjakan tinggi)
	if rand.Float64() > 0.90 {
		cpu += 30.0 + rand.Float64()*20.0
		lat += 200.0 + rand.Float64()*300.0
	}

	return Telemetry{CPU: cpu, Memory: mem, Latency: lat}
}

func streamTelemetry(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("Upgrade error:", err)
		return
	}
	defer conn.Close()

	// 500ms ticker untuk mensimulasikan High-Frequency Data Streaming
	ticker := time.NewTicker(500 * time.Millisecond)
	defer ticker.Stop()

	client := &http.Client{Timeout: 1 * time.Second}

	for range ticker.C {
		metrics := generateMetrics()

		// Kirim data ke Python ML Engine untuk analisa
		payload, _ := json.Marshal(metrics)
		req, _ := http.NewRequest("POST", "http://ml-engine:8000/analyze", bytes.NewBuffer(payload))
		req.Header.Set("Content-Type", "application/json")
		
		var mlResp MLResponse
		resp, err := client.Do(req)
		if err == nil {
			defer resp.Body.Close()
			json.NewDecoder(resp.Body).Decode(&mlResp)
		} else {
			log.Println("Error connecting to ML Engine:", err)
		}

		// Kirim agregasi metrik dan hasil analisis ke Frontend Dashboard
		update := DashboardUpdate{
			Metrics:  metrics,
			Analysis: mlResp,
		}

		if err := conn.WriteJSON(update); err != nil {
			log.Println("WebSocket client disconnected")
			break
		}
	}
}

func main() {
	http.HandleFunc("/stream", streamTelemetry)
	log.Println("🚀 Nexus Gateway (Golang) running on port :8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}
