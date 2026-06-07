# Rajasthan Mandi Intelligence

Rajasthan Mandi Intelligence is a reproducible market-analysis and decision-support prototype built on official mandi price data. It identifies cross-market price dispersion, Jaipur district premiums, and percentile-based procurement heuristics for selected commodities.

## Primary Research Objectives
- **Price Dispersion Analysis**: Verify statistical dispersion between spatial nodes (Jaipur, Jodhpur, Kota, etc.) for mustard, wheat, and onion crops.
- **Jaipur Price Premiums**: Analyze terminal consumption premiums at regional transport hubs.
- **Price Band Analysis**: Measure stability bands for grains vs volatile supply-sensitive perishables.

## Metric Reproducibility Table
The following metrics are computed directly by the pipeline code from the merged dataset:

| Metric | Computed Value | Formula / Data Source |
| :--- | :--- | :--- |
| **Onion CV** | `0.6150` | Standard Deviation / Mean of Onion price |
| **Wheat CV** | `0.0644` | Standard Deviation / Mean of Wheat price |
| **Jaipur Onion Premium** | `14.58%` | (Jaipur Mean - Non-Jaipur Mean) / Non-Jaipur Mean |
| **Jaipur Wheat Premium** | `4.00%` | (Jaipur Mean - Non-Jaipur Mean) / Non-Jaipur Mean |
| **Wheat Price Band** | `₹2,250 – ₹2,720` | Full range (Min to Max) of Wheat price |
| **Bajra Price Band** | `₹1,880 – ₹2,600` | Full range (Min to Max) of Bajra price |

## Setup & Execution
```bash
# Create and activate python virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install requirements
pip install -r requirements.txt

# Run data pipeline
node src/fetch_data.js
python src/clean_data.py
python src/analyze_data.py

# Run reproducibility verification script
npx tsx src/compute_reproducible_metrics.ts
```

## Running the Web Dashboard
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.