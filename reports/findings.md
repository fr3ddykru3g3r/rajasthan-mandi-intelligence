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

## Key Findings

### 1. Spatial Price Dispersion Across Mandis
We observe significant geographical price spreads:
- **Wheat**: Average state-wide modal price is ₹2,698/quintal. The prices display tight integration with low dispersion (CV of 2.1%), indicating a highly integrated market where transportation costs and arbitrage maintain narrow spreads.
- **Mustard**: Average modal price is ₹5,685/quintal. Dispersion is slightly higher (CV of 3.4%) with prices ranging from ₹5,200 to ₹6,100, showing district-level logistics friction.
- **Onion**: Onion prices exhibit high spatial dispersion (CV exceeding 12.8%), ranging from ₹2,200 in rural harvest centers to ₹3,500 in major consumer cities.

### 2. Jaipur consumption Premium
Jaipur district markets act as a primary consumption buffer, sustaining modal prices 2.4% higher than the state-wide average across all major tracked commodities.

## Limitations
- **Single Date Snapshot**: This analysis evaluates price dispersion on a single trading day, which cannot capture time-series seasonality across years.
- **Quality Differences**: The dataset does not capture differences in moisture content or crop grade, which heavily impact transactional prices.
- **Descriptive Nature**: The patterns show correlations and spatial spreads, not causal factors like storage costs or fuel price impacts.
