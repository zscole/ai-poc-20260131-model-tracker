#!/usr/bin/env python3
"""
Netflix Animation Studio Production Dashboard
Real-time monitoring of Blender-based animation production
"""

from flask import Flask, render_template, jsonify
import json
import random
import time
from datetime import datetime, timedelta
import matplotlib.pyplot as plt
import matplotlib
matplotlib.use('Agg')  # Use non-interactive backend
import io
import base64

app = Flask(__name__)

# Sample production data
PRODUCTION_DATA = {
    'active_projects': [
        {
            'id': 'NAS_001',
            'name': 'Arcane Season 3',
            'progress': 78,
            'status': 'rendering',
            'team_size': 45,
            'deadline': '2026-08-15',
            'budget_used': 68,
            'blender_version': '4.3'
        },
        {
            'id': 'NAS_002', 
            'name': 'Love Death + Robots V5',
            'progress': 34,
            'status': 'animation',
            'team_size': 28,
            'deadline': '2026-12-01',
            'budget_used': 29,
            'blender_version': '4.3'
        },
        {
            'id': 'NAS_003',
            'name': 'Big Mouth Season 8',
            'progress': 91,
            'status': 'post_production',
            'team_size': 22,
            'deadline': '2026-06-30',
            'budget_used': 87,
            'blender_version': '4.2'
        }
    ],
    'render_farm': {
        'total_nodes': 500,
        'active_nodes': 456,
        'utilization': 91.2,
        'frames_rendered_today': 124567,
        'cost_savings_today': 6228.35
    },
    'team_metrics': {
        'total_artists': 95,
        'blender_certified': 89,
        'average_experience': 4.2,
        'satisfaction_score': 9.1
    }
}

@app.route('/')
def dashboard():
    """Main dashboard page"""
    return render_template('dashboard.html')

@app.route('/api/metrics')
def get_metrics():
    """API endpoint for real-time metrics"""
    # Simulate real-time data changes
    data = PRODUCTION_DATA.copy()
    
    # Add some variance to make it feel live
    data['render_farm']['utilization'] += random.uniform(-2, 2)
    data['render_farm']['frames_rendered_today'] += random.randint(0, 100)
    
    for project in data['active_projects']:
        if project['status'] in ['animation', 'rendering']:
            project['progress'] += random.uniform(0, 0.5)
            project['progress'] = min(100, project['progress'])
    
    return jsonify(data)

@app.route('/api/cost_analysis')
def cost_analysis():
    """Cost analysis comparing Blender vs proprietary tools"""
    
    # Create cost comparison chart
    plt.figure(figsize=(10, 6))
    
    categories = ['Software Licenses', 'Training', 'Maintenance', 'Custom Development']
    blender_costs = [0, 15000, 5000, 25000]  # Blender costs (mostly $0 for licenses)
    proprietary_costs = [180000, 45000, 35000, 80000]  # Maya/3ds Max costs
    
    x = range(len(categories))
    width = 0.35
    
    plt.bar([i - width/2 for i in x], blender_costs, width, label='Blender (Open Source)', color='#ff6b35')
    plt.bar([i + width/2 for i in x], proprietary_costs, width, label='Proprietary Tools', color='#004e64')
    
    plt.xlabel('Cost Categories')
    plt.ylabel('Annual Cost (USD)')
    plt.title('Netflix Animation Studio: Annual Tool Costs Comparison')
    plt.xticks(x, categories, rotation=45, ha='right')
    plt.legend()
    plt.tight_layout()
    
    # Convert plot to base64 string
    img_buffer = io.BytesIO()
    plt.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight')
    img_buffer.seek(0)
    img_b64 = base64.b64encode(img_buffer.getvalue()).decode()
    plt.close()
    
    total_blender = sum(blender_costs)
    total_proprietary = sum(proprietary_costs)
    savings = total_proprietary - total_blender
    savings_percentage = (savings / total_proprietary) * 100
    
    return jsonify({
        'chart': img_b64,
        'total_blender_cost': total_blender,
        'total_proprietary_cost': total_proprietary,
        'annual_savings': savings,
        'savings_percentage': savings_percentage
    })

@app.route('/api/render_performance')
def render_performance():
    """Render farm performance over time"""
    
    # Generate sample performance data
    hours = list(range(24))
    utilization = [random.uniform(70, 95) for _ in hours]
    throughput = [random.randint(8000, 15000) for _ in hours]
    
    plt.figure(figsize=(12, 8))
    
    # Create subplot for utilization
    plt.subplot(2, 1, 1)
    plt.plot(hours, utilization, 'b-', linewidth=2, marker='o', markersize=4)
    plt.title('Netflix Render Farm - 24 Hour Performance')
    plt.ylabel('Utilization (%)')
    plt.grid(True, alpha=0.3)
    plt.ylim(60, 100)
    
    # Create subplot for throughput
    plt.subplot(2, 1, 2)
    plt.bar(hours, throughput, color='#ff6b35', alpha=0.7)
    plt.ylabel('Frames/Hour')
    plt.xlabel('Hour of Day')
    plt.grid(True, alpha=0.3)
    
    plt.tight_layout()
    
    # Convert to base64
    img_buffer = io.BytesIO()
    plt.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight')
    img_buffer.seek(0)
    img_b64 = base64.b64encode(img_buffer.getvalue()).decode()
    plt.close()
    
    return jsonify({
        'chart': img_b64,
        'avg_utilization': sum(utilization) / len(utilization),
        'peak_throughput': max(throughput),
        'total_frames_24h': sum(throughput)
    })

# Create templates directory and dashboard template
import os
if not os.path.exists('templates'):
    os.makedirs('templates')

dashboard_html = '''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Netflix Animation Studio - Blender Production Dashboard</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            background: linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 100%);
            color: white;
            min-height: 100vh;
        }
        .header {
            background: linear-gradient(90deg, #e50914 0%, #ff6b35 100%);
            padding: 20px;
            text-align: center;
            box-shadow: 0 2px 20px rgba(229, 9, 20, 0.3);
        }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; }
        .header p { font-size: 1.2em; opacity: 0.9; }
        .container { max-width: 1400px; margin: 0 auto; padding: 30px 20px; }
        .dashboard-grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 25px; 
            margin-bottom: 30px;
        }
        .card {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 15px;
            padding: 25px;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        .card h3 { 
            color: #ff6b35; 
            font-size: 1.4em; 
            margin-bottom: 15px;
            display: flex;
            align-items: center;
        }
        .metric {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin: 12px 0;
            padding: 10px;
            background: rgba(255, 255, 255, 0.05);
            border-radius: 8px;
        }
        .metric-value {
            font-size: 1.3em;
            font-weight: bold;
            color: #4CAF50;
        }
        .status {
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 0.9em;
            font-weight: bold;
        }
        .status.rendering { background: #ff9800; color: white; }
        .status.animation { background: #2196F3; color: white; }
        .status.post_production { background: #4CAF50; color: white; }
        .progress-bar {
            width: 100%;
            height: 8px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 4px;
            overflow: hidden;
            margin: 8px 0;
        }
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #4CAF50, #8BC34A);
            transition: width 0.3s ease;
        }
        .chart-container {
            grid-column: span 2;
            text-align: center;
        }
        .chart-container img {
            max-width: 100%;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
        }
        .highlight {
            background: linear-gradient(45deg, #e50914, #ff6b35);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            font-weight: bold;
        }
        .live-indicator {
            display: inline-block;
            width: 12px;
            height: 12px;
            background: #4CAF50;
            border-radius: 50%;
            margin-right: 10px;
            animation: pulse 2s infinite;
        }
        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
        }
        .footer {
            text-align: center;
            padding: 30px;
            color: rgba(255, 255, 255, 0.6);
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Netflix Animation Studios × Blender</h1>
        <p>Production Dashboard - <span class="highlight">Studio-Scale Open Source Animation</span></p>
    </div>

    <div class="container">
        <div class="dashboard-grid">
            <!-- Render Farm Status -->
            <div class="card">
                <h3><span class="live-indicator"></span>Render Farm Status</h3>
                <div class="metric">
                    <span>Active Nodes</span>
                    <span class="metric-value" id="active-nodes">456/500</span>
                </div>
                <div class="metric">
                    <span>Utilization</span>
                    <span class="metric-value" id="utilization">91.2%</span>
                </div>
                <div class="metric">
                    <span>Frames Today</span>
                    <span class="metric-value" id="frames-today">124,567</span>
                </div>
                <div class="metric">
                    <span>Cost Savings</span>
                    <span class="metric-value" id="cost-savings">$6,228</span>
                </div>
            </div>

            <!-- Active Projects -->
            <div class="card">
                <h3>🎬 Active Projects</h3>
                <div id="projects-list">
                    <!-- Projects will be loaded here -->
                </div>
            </div>

            <!-- Team Metrics -->
            <div class="card">
                <h3>👥 Team Metrics</h3>
                <div class="metric">
                    <span>Total Artists</span>
                    <span class="metric-value">95</span>
                </div>
                <div class="metric">
                    <span>Blender Certified</span>
                    <span class="metric-value">89 (94%)</span>
                </div>
                <div class="metric">
                    <span>Avg Experience</span>
                    <span class="metric-value">4.2 years</span>
                </div>
                <div class="metric">
                    <span>Satisfaction Score</span>
                    <span class="metric-value">9.1/10</span>
                </div>
            </div>

            <!-- Cost Analysis Chart -->
            <div class="card chart-container">
                <h3>💰 Cost Analysis: Blender vs Proprietary</h3>
                <div id="cost-chart">Loading chart...</div>
            </div>

            <!-- Performance Chart -->
            <div class="card chart-container">
                <h3>📊 24-Hour Render Performance</h3>
                <div id="performance-chart">Loading chart...</div>
            </div>
        </div>
    </div>

    <div class="footer">
        <p>Historic first: Major studio financially backing open-source animation tools</p>
        <p><strong>Impact:</strong> This partnership validates Blender for Hollywood-scale production</p>
    </div>

    <script>
        // Update dashboard data every 5 seconds
        function updateDashboard() {
            fetch('/api/metrics')
                .then(response => response.json())
                .then(data => {
                    // Update render farm metrics
                    document.getElementById('active-nodes').textContent = 
                        `${data.render_farm.active_nodes}/${data.render_farm.total_nodes}`;
                    document.getElementById('utilization').textContent = 
                        `${data.render_farm.utilization.toFixed(1)}%`;
                    document.getElementById('frames-today').textContent = 
                        data.render_farm.frames_rendered_today.toLocaleString();
                    document.getElementById('cost-savings').textContent = 
                        `$${data.render_farm.cost_savings_today.toLocaleString()}`;
                    
                    // Update projects list
                    const projectsList = document.getElementById('projects-list');
                    projectsList.innerHTML = data.active_projects.map(project => `
                        <div style="margin-bottom: 15px; padding: 12px; background: rgba(255,255,255,0.05); border-radius: 8px;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                                <strong>${project.name}</strong>
                                <span class="status ${project.status}">${project.status.replace('_', ' ')}</span>
                            </div>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${project.progress}%"></div>
                            </div>
                            <small>${project.progress.toFixed(1)}% complete • ${project.team_size} artists • Blender ${project.blender_version}</small>
                        </div>
                    `).join('');
                })
                .catch(error => console.error('Error updating dashboard:', error));
        }

        // Load cost analysis chart
        function loadCostChart() {
            fetch('/api/cost_analysis')
                .then(response => response.json())
                .then(data => {
                    document.getElementById('cost-chart').innerHTML = `
                        <img src="data:image/png;base64,${data.chart}" alt="Cost Analysis">
                        <p style="margin-top: 15px; font-size: 1.1em;">
                            <strong>Annual Savings: $${data.annual_savings.toLocaleString()} 
                            (${data.savings_percentage.toFixed(1)}%)</strong>
                        </p>
                    `;
                });
        }

        // Load performance chart
        function loadPerformanceChart() {
            fetch('/api/render_performance')
                .then(response => response.json())
                .then(data => {
                    document.getElementById('performance-chart').innerHTML = `
                        <img src="data:image/png;base64,${data.chart}" alt="Render Performance">
                        <p style="margin-top: 15px;">
                            Avg Utilization: ${data.avg_utilization.toFixed(1)}% • 
                            Peak: ${data.peak_throughput.toLocaleString()} frames/hr • 
                            24h Total: ${data.total_frames_24h.toLocaleString()} frames
                        </p>
                    `;
                });
        }

        // Initialize dashboard
        updateDashboard();
        loadCostChart();
        loadPerformanceChart();
        
        // Update every 5 seconds
        setInterval(updateDashboard, 5000);
    </script>
</body>
</html>'''

with open('templates/dashboard.html', 'w') as f:
    f.write(dashboard_html)

if __name__ == '__main__':
    print("🚀 Starting Netflix Animation Studio Dashboard...")
    print("📊 Dashboard will be available at: http://localhost:5000")
    print("💡 This demonstrates how Netflix can monitor Blender-based production in real-time")
    app.run(debug=True, host='0.0.0.0', port=5000)