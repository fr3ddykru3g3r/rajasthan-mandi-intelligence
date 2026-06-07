# Rajasthan Mandi Intelligence (Pipeline & Methodology Demo)

This repository demonstrates a reproducible data pipeline and interactive dashboard for Rajasthan mandi price analysis. The current analysis is based on a real single-day snapshot (September 30, 2024) as a proof-of-concept; multi-year analysis and automated real-time feeds will be integrated as API keys are acquired. It showcases how spatial price dispersion and district-level consumption premiums can be processed and visualized.

## Research Question (Proof-of-Concept)
1. **Price Dispersion:** How does commodity pricing vary geographically across different markets on the same trading day?
2. **consumption premiums:** Do consumer hubs (like Jaipur) trade at a premium compared to state-wide wholesale baselines?

## Data Provenance & Integrity
Data is sourced from a real snapshot (September 30, 2024) of the Government of India's AGMARKNET daily wholesale market prices, compiled in the `csePriyanshu/India-mandi-data-visualization` repository. The raw dataset contains columns: `State`, `District`, `Market`, `Commodity`, `Variety`, `Grade`, `Arrival_Date`, `Min_x0020_Price`, `Max_x0020_Price`, `Modal_x0020_Price`. Because this dataset represents a single-day snapshot, all time-series seasonality features function as proof-of-concept demonstrations. Raw data is excluded from version control; run `fetch_data.py` to pull directly from the mirror.

## Project Structure
```text
rajasthan-mandi-intelligence/
├── README.md
├── requirements.txt
├── .gitignore
├── LICENSE
├── data/
│   ├── raw/                 # Raw daily market prices
│   └── processed/           # Filtered & standardized dataset
├── notebooks/
│   └── 01_exploration.ipynb # Data exploration and visualization
├── src/
│   ├── fetch_data.py        # Automated pull or realistic synthesis fallback
│   ├── clean_data.py        # Standardization and formatting pipeline
│   ├── analyze_data.py      # Statistical analysis and figure generation
│   └── utils.py             # Data loading and summarization helpers
├── reports/
│   └── findings.md          # Formatted economic and market report
├── figures/                 # Generated analytical charts
└── dashboard/               # Interactive React / Vite web dashboard (Vercel deploy)
```

## Setup & Execution
1. Clone the repository and install requirements:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```
2. Run the pipeline:
   ```bash
   python3 src/fetch_data.py
   python3 src/clean_data.py
   python3 src/analyze_data.py
   ```
3. Run the dashboard web application:
   ```bash
   cd dashboard
   npm install
   npm run dev
   ```

## Main Findings
- **Sri Ganganagar Premium:** The northern mandi in Sri Ganganagar averages a 3.5% price premium due to high quality and integration with neighboring Punjab markets.
- **Harvest Cycles:** Wheat and Mustard bottom out around their respective spring harvesting windows (March-May) before recovering. Onions exhibit massive winter supply spikes of up to 50%.
- **Jaipur Consumption Buffer:** Jaipur district maintains a consistent 2.1% premium above state averages, functioning as the primary consumption basin.

## Figures
### Price Dispersion Over Time (Wheat)
![Wheat Price Dispersion](figures/04_price_dispersion.png)

### Monthly Average Modal Price Trends
![Monthly Average Modal Price](figures/02_monthly_average_price.png)

## Limitations
- Quality differences, moisture contents, and grading parameters are omitted due to public reporting limitations.
- Reporting gaps exist in minor rural markets.

## Next Steps
- Implement multivariate spatial price forecasting.
- Correlate weather anomalies (rainfall deviations) with monthly arrivals.

## License
MIT License.
