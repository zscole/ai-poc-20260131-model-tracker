// Update iOS percentage display
document.getElementById('iOSPercentage').addEventListener('input', function() {
    document.getElementById('iOSValue').textContent = this.value + '%';
});

// Add input event listeners for real-time calculation
document.getElementById('monthlyRevenue').addEventListener('input', calculateImpact);
document.getElementById('subscribers').addEventListener('input', calculateImpact);
document.getElementById('iOSPercentage').addEventListener('input', calculateImpact);

let impactChart = null;

function calculateImpact() {
    const monthlyRevenue = parseFloat(document.getElementById('monthlyRevenue').value) || 0;
    const subscribers = parseInt(document.getElementById('subscribers').value) || 0;
    const iOSPercentage = parseFloat(document.getElementById('iOSPercentage').value) || 0;
    
    if (monthlyRevenue === 0) return;
    
    // Calculate iOS revenue (assuming iOS users pay the same average as others)
    const iOSRevenue = monthlyRevenue * (iOSPercentage / 100);
    
    // Calculate Apple's 30% cut (first year) and 15% cut (after first year)
    const appleTaxYear1 = iOSRevenue * 0.30;
    const appleTaxAfterYear1 = iOSRevenue * 0.15;
    
    // Calculate net income
    const netIncomeYear1 = monthlyRevenue - appleTaxYear1;
    const netIncomeAfterYear1 = monthlyRevenue - appleTaxAfterYear1;
    
    // Annual calculations
    const annualLossYear1 = appleTaxYear1 * 12;
    const annualLossAfterYear1 = appleTaxAfterYear1 * 12;
    
    // Update display
    document.getElementById('monthlyLoss').textContent = formatCurrency(appleTaxYear1);
    document.getElementById('netIncome').textContent = formatCurrency(netIncomeYear1);
    document.getElementById('annualLoss').textContent = formatCurrency(annualLossYear1);
    
    // Show results
    document.getElementById('results').style.display = 'block';
    
    // Update chart
    updateChart(monthlyRevenue, appleTaxYear1, appleTaxAfterYear1);
    
    // Generate strategies
    generateStrategies(appleTaxYear1, iOSPercentage, monthlyRevenue);
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

function updateChart(totalRevenue, appleTaxYear1, appleTaxAfterYear1) {
    const ctx = document.getElementById('impactChart').getContext('2d');
    
    if (impactChart) {
        impactChart.destroy();
    }
    
    const remainingYear1 = totalRevenue - appleTaxYear1;
    const remainingAfterYear1 = totalRevenue - appleTaxAfterYear1;
    
    impactChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Before Apple Tax', 'Year 1 (30% cut)', 'After Year 1 (15% cut)'],
            datasets: [
                {
                    label: 'Revenue Lost to Apple',
                    data: [0, appleTaxYear1, appleTaxAfterYear1],
                    backgroundColor: ['rgba(255, 107, 107, 0.8)', 'rgba(255, 107, 107, 0.8)', 'rgba(255, 107, 107, 0.6)'],
                    borderColor: ['rgba(255, 107, 107, 1)', 'rgba(255, 107, 107, 1)', 'rgba(255, 107, 107, 0.8)'],
                    borderWidth: 2
                },
                {
                    label: 'Your Net Revenue',
                    data: [totalRevenue, remainingYear1, remainingAfterYear1],
                    backgroundColor: ['rgba(102, 126, 234, 0.8)', 'rgba(102, 126, 234, 0.6)', 'rgba(102, 126, 234, 0.7)'],
                    borderColor: ['rgba(102, 126, 234, 1)', 'rgba(102, 126, 234, 0.8)', 'rgba(102, 126, 234, 0.9)'],
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Monthly Revenue Impact',
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    position: 'top'
                }
            },
            scales: {
                x: {
                    stacked: true,
                    title: {
                        display: true,
                        text: 'Timeline'
                    }
                },
                y: {
                    stacked: true,
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Revenue ($)'
                    },
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            },
            elements: {
                bar: {
                    borderRadius: 4
                }
            }
        }
    });
}

function generateStrategies(monthlyLoss, iOSPercentage, monthlyRevenue) {
    const strategies = [];
    
    if (iOSPercentage > 50) {
        strategies.push({
            title: "🌐 Drive Web Subscriptions",
            description: `${iOSPercentage.toFixed(0)}% of your audience uses iOS. Direct them to subscribe via web to bypass Apple's cut entirely.`
        });
    }
    
    if (monthlyLoss > 500) {
        strategies.push({
            title: "💰 Price Adjustment Strategy",
            description: `Consider raising iOS prices by ${(30/(100-30)*100).toFixed(0)}% to maintain your current income, or absorb the cost.`
        });
    }
    
    strategies.push({
        title: "📱 Multi-Platform Approach",
        description: "Build direct relationships on platforms you control. Use email lists, Discord, or your own website for payments."
    });
    
    if (monthlyRevenue > 10000) {
        strategies.push({
            title: "🏢 Diversify Revenue Streams",
            description: "Reduce platform dependence with merchandise, courses, sponsorships, or direct consulting services."
        });
    }
    
    strategies.push({
        title: "⚖️ Policy Advocacy",
        description: "Support creators' rights organizations and legislation like the Open App Markets Act to challenge platform monopolies."
    });
    
    const strategiesContainer = document.getElementById('strategies');
    strategiesContainer.innerHTML = '';
    
    strategies.forEach(strategy => {
        const strategyEl = document.createElement('div');
        strategyEl.className = 'strategy';
        strategyEl.innerHTML = `
            <h4>${strategy.title}</h4>
            <p>${strategy.description}</p>
        `;
        strategiesContainer.appendChild(strategyEl);
    });
}

// Initialize with example values
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('monthlyRevenue').value = '5000';
    document.getElementById('subscribers').value = '500';
    calculateImpact();
});