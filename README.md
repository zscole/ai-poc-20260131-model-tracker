# AI Model Performance Degradation Tracker

🚨 **BREAKING**: First-ever systematic tracking of AI model performance degradation with statistical significance testing.

## What This Is

MarginLab just released a groundbreaking tracker that monitors Claude Code's performance in real-time, showing **statistically significant degradation** over 30 days. This is huge because:

- ✅ **First public systematic monitoring** of AI model degradation
- ✅ **Statistical significance testing** (p < 0.05) 
- ✅ **Real-world benchmarks** using SWE-Bench-Pro
- ✅ **Daily tracking** with transparent methodology

## The Data

- **Baseline**: 58% pass rate (historical average)
- **Current**: 54% pass rate (4% degradation)
- **Status**: ⚠️ Degradation detected over past 30 days
- **Methodology**: 705 evaluations over 30 days using Claude Code CLI directly

## Why This Matters

1. **Transparency**: AI companies rarely disclose performance changes
2. **Accountability**: Statistical proof of degradation
3. **User Impact**: Developers using Claude Code are getting worse results
4. **Industry First**: No one else is doing public, rigorous model monitoring

## PoC Demo

This repository demonstrates how to build similar tracking systems for any AI model.

### Features
- Real-time performance monitoring
- Statistical significance testing  
- Trend visualization
- Alert system for degradation detection

### Setup

```bash
pip install -r requirements.txt
python tracker.py --model claude-code --benchmark swe-bench-pro
```

## Links

- **Original Tracker**: https://marginlab.ai/trackers/claude-code/
- **HackerNews Discussion**: 746 points and counting
- **Our PoC**: Working demo of the concept

---

*Built in response to the MarginLab Claude Code tracker that hit #1 on HackerNews*