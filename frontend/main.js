// DOM Elements
const cpuVal = document.getElementById('cpu-val');
const memVal = document.getElementById('mem-val');
const latVal = document.getElementById('lat-val');
const cpuBar = document.getElementById('cpu-bar');
const memBar = document.getElementById('mem-bar');
const latBar = document.getElementById('lat-bar');
const riskCircle = document.getElementById('risk-circle');
const riskScore = document.getElementById('risk-score');
const anomalyAlert = document.getElementById('anomaly-alert');
const terminal = document.getElementById('terminal');
const statusBadge = document.getElementById('ws-status');

function connectWS() {
    // Menghubungkan ke API Gateway Golang (port 8080)
    const wsUrl = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname === ''
        ? 'ws://localhost:8080/stream' 
        : `ws://${window.location.hostname}:8080/stream`;
        
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
        statusBadge.textContent = 'SYSTEM ONLINE';
        statusBadge.style.background = 'rgba(16, 185, 129, 0.1)';
        statusBadge.style.color = 'var(--accent-green)';
        statusBadge.style.borderColor = 'rgba(16, 185, 129, 0.3)';
    };

    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        updateDashboard(data);
    };

    ws.onclose = () => {
        statusBadge.textContent = 'CONNECTION LOST';
        statusBadge.style.background = 'rgba(239, 68, 68, 0.1)';
        statusBadge.style.color = 'var(--accent-red)';
        statusBadge.style.borderColor = 'rgba(239, 68, 68, 0.3)';
        // Reconnection logic
        setTimeout(connectWS, 3000);
    };
}

function updateDashboard(data) {
    const { metrics, analysis } = data;

    // 1. Update CPU Metric
    cpuVal.textContent = metrics.cpu.toFixed(1) + '%';
    cpuBar.style.width = metrics.cpu + '%';
    if(metrics.cpu > 80) cpuBar.classList.add('danger'); else cpuBar.classList.remove('danger');

    // 2. Update Memory Metric
    memVal.textContent = metrics.memory.toFixed(1) + '%';
    memBar.style.width = metrics.memory + '%';
    if(metrics.memory > 85) memBar.classList.add('danger'); else memBar.classList.remove('danger');

    // 3. Update Latency Metric
    latVal.textContent = metrics.latency.toFixed(0) + 'ms';
    const latPercent = Math.min((metrics.latency / 500) * 100, 100);
    latBar.style.width = latPercent + '%';
    if(metrics.latency > 300) latBar.classList.add('danger'); else latBar.classList.remove('danger');

    // 4. Update AI Threat Analysis
    riskScore.textContent = analysis.risk_score.toFixed(2);
    
    if(analysis.is_anomaly) {
        riskCircle.style.borderColor = 'var(--accent-red)';
        riskCircle.style.boxShadow = '0 0 40px rgba(239, 68, 68, 0.6)';
        anomalyAlert.className = 'anomaly-alert danger';
        anomalyAlert.innerHTML = `⚠️ CRITICAL ANOMALY DETECTED<br><span style="font-size:0.85rem;font-weight:400;color:#fca5a5;">Action required. Potential DDOS or Node Failure.</span>`;
    } else {
        riskCircle.style.borderColor = 'var(--accent-blue)';
        riskCircle.style.boxShadow = '0 0 30px rgba(59, 130, 246, 0.2)';
        anomalyAlert.className = 'anomaly-alert';
        anomalyAlert.innerHTML = `✅ System Operating Normally<br><span style="font-size:0.85rem;font-weight:400;color:#94a3b8;">All metrics within safe thresholds.</span>`;
    }

    // 5. Update Terminal Log
    addLog(metrics, analysis);
}

function addLog(metrics, analysis) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    
    const now = new Date();
    const timeStr = now.toISOString().split('T')[1].substring(0, 12); // HH:MM:SS.mmm
    
    const msgClass = analysis.is_anomaly ? 'alert' : 'normal';
    const statusText = analysis.is_anomaly ? '[ALERT]' : '[INFO] ';
    
    const msgText = `${statusText} CPU:${metrics.cpu.toFixed(1).padStart(5, ' ')}% | MEM:${metrics.memory.toFixed(1).padStart(5, ' ')}% | LAT:${metrics.latency.toFixed(0).padStart(4, ' ')}ms | ML_RISK:${analysis.risk_score.toFixed(3)}`;
    
    entry.innerHTML = `<span class="log-time">[${timeStr}]</span> <span class="log-msg ${msgClass}">${msgText}</span>`;
    
    terminal.prepend(entry);
    
    // Auto cleanup old logs to prevent DOM memory leak
    if(terminal.children.length > 60) {
        terminal.removeChild(terminal.lastChild);
    }
}

// Start Application
connectWS();
