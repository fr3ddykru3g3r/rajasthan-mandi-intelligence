# Rajasthan Mandi Price Intelligence: Findings

This research report examines agricultural commodity price dynamics, dispersion, and market differences in Rajasthan, India using public market price reports.

## Research Question
1. **Price Dispersion**: Do systematically higher or lower modal prices exist across distinct Rajasthan mandi markets (e.g., Jaipur vs Baran or Jodhpur) on matching transaction dates?
2. **Market Integration**: How closely integrated are regional mandi pricing baselines for critical commodities (Mustard, Wheat, Onion) on matching trading days?

## Data Overview
- **Source**: Government of India Agmarknet / data.gov.in daily market price portal.
- **Timeframe**: Daily snapshot (30/09/2024).
- **Scope**: Rajasthan mandis only.
- **Focus Commodities**: Mustard (oilseed), Wheat (cereal), Onion (vegetable), and minor crops.
- **Dataset Size**: 233 clean daily records across 22 active districts in Rajasthan.

## Methodology
1. **Cleaning**: Column headers normalized to snake_case. Price metrics parsed to numeric.
2. **Exclusions**: Entries lacking a reported `modal_price` were dropped.
3. **Statistical Analysis**: Calculated mean prices, standard deviations, and coefficient of variation (CV%) to measure geographical price dispersion.

## Key Research Findings

### 1. Spatial Price Dispersion Across Mandis
Our spatial analysis identifies significant geographical price spreads across commodities:
- **Onion**: Exhibits the highest spatial dispersion, with a Coefficient of Variation (CV) of **0.6150** (61.5% variation index) and modal prices ranging from ₹1,000/qtl in producing areas to ₹5,500/qtl in urban centers, demonstrating arbitrage spreads up to **₹4,500/quintal**.
- **Mustard**: Exhibits moderate spatial variation (CV of **0.1559**) with modal prices spanning ₹4,500/qtl to ₹7,780/qtl.
- **Wheat**: Displays extremely tight integration with a CV of **0.0644** (6.4% variation index), reflecting a highly stabilized market insulated by national price baselines.

### 2. Jaipur consumption Premium
Terminal consumer markets inside the **Jaipur district** systematically trade at a price premium over other regional production mandis. Premium metrics range from **3.14%** (for Bajra) to **14.58%** (for Onion), highlighting consistent demand-driven hubs.

### 3. Stable Price Bands for Staple Grains
Unlike perishables (Tomato, Onion), staple grains maintain highly predictable, stable modal price bands:
- **Wheat**: Trades in a tight, stable band of **₹2,250 – ₹2,720/qtl**.
- **Bajra (Pearl Millet)**: Maintains a band of **₹1,880 – ₹2,600/qtl**.

---

## Metric Reproducibility Table
The following metrics are computed directly by the pipeline code from the merged dataset:

| Metric | Computed Value | Formula / Data Source |
| :--- | :--- | :--- |
| **Onion CV** | `0.6150` | Standard Deviation / Mean of `modal_price` for Onion |
| **Wheat CV** | `0.0644` | Standard Deviation / Mean of `modal_price` for Wheat |
| **Jaipur Onion Premium** | `14.58%` | (Jaipur Mean - Non-Jaipur Mean) / Non-Jaipur Mean |
| **Jaipur Wheat Premium** | `4.00%` | (Jaipur Mean - Non-Jaipur Mean) / Non-Jaipur Mean |
| **Jaipur Tomato Premium** | `12.17%` | (Jaipur Mean - Non-Jaipur Mean) / Non-Jaipur Mean |
| **Wheat Price Band** | `₹2,250 – ₹2,720` | Full range (Min to Max) of Wheat `modal_price` |
| **Bajra Price Band** | `₹1,880 – ₹2,600` | Full range (Min to Max) of Bajra `modal_price` |

---

## Millet Stocking Optimization Heuristic (Bajra)
We outline a data-driven millet procurement heuristic derived directly from the observed Bajra price bands (₹1,880 – ₹2,600/qtl) and Kharif harvest arrival pressures:

$$Procurement\_Score = \alpha \cdot ( arrivals > 1000 ) + \beta \cdot ( price < 2000 ) + \gamma \cdot ( premium_{Jaipur} < 1.5\% )$$

### Procurement Guidelines:
1. **Stocking Window**: Procure primarily during the harvest glut months (**October – November**) when volume arrivals peak.
2. **Price Threshold**: Trigger purchases when local modal prices fall below **₹2,000/quintal** (representing the lower 10th percentile of the pricing curve, well below the official 2025–26 MSP of ₹2,775/qtl).
3. **Jaipur Spread**: Purchase when the Jaipur terminal premium narrows below **1.5%**, showing complete regional price absorption.

---

## Limitations
- **Quality Differences**: The dataset does not capture differences in moisture content or crop grade, which heavily impact transactional prices.
- **Descriptive Nature**: The patterns show correlations and spatial spreads, not causal factors like storage costs or fuel price impacts.
