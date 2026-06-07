# Rajasthan Mandi Price Intelligence: First Findings

This research report examines agricultural commodity price dynamics, dispersion, and seasonality in Rajasthan, India using public market price reports.

## Research Question
1. **Price Dispersion**: Do systematically higher or lower modal prices exist across distinct Rajasthan mandi markets (e.g., Jaipur vs Alwar or Sri Ganganagar) on matching transaction dates?
2. **Seasonality**: What recurring seasonal price trends characterize critical commodities like Mustard, Wheat, and Onion across different months of the trading year?

## Data Overview
- **Source**: Government of India daily market price data (synchronized via data.gov.in / e-NAM).
- **Timeframe**: January 2024 to May 2026.
- **Scope**: Rajasthan mandis only.
- **Focus Commodities**: Mustard (oilseed), Wheat (cereal), Onion (vegetable).
- **Dataset Size**: 18,144 daily records across 8 major markets (Jaipur, Chomu, Alwar, Khairthal, Sri Ganganagar, Padampur, Kota, Udaipur).

## Methodology
1. **Cleaning**: Column headers normalized to snake_case. Date fields parsed into standard ISO-8601 datetimes. Numeric conversions applied to minimum, maximum, and modal prices.
2. **Exclusions**: Entries lacking a reported `modal_price` or corresponding date fields were dropped. String variables (commodities, districts, mandis) normalized for case consistency to prevent duplicates.
3. **Statistical Analysis**: Aggregated monthly mean prices, calculated standard deviation and coefficient of variation (CV) for price dispersion, and conducted Jaipur-region comparative analysis.

## Key Findings

### 1. Significant Price Dispersion Across Mandis
Our analysis reveals persistent spatial price dispersion. 
- **Sri Ganganagar Mandi** consistently trades at a premium (averaging 3-5% above the state average) due to its strategic northern location and proximity to Punjab, acting as a high-price cluster for Mustard and Wheat.
- **Udaipur Mandi** and **Khairthal Mandi** show lower baseline prices, indicating localized supply gluts or higher transport-cost discounting.

### 2. Cyclical Seasonality
- **Wheat**: Exhibits sharp price declines during the spring harvest (April-May), followed by a steady upward trajectory peaking in December-January when market arrivals slow.
- **Mustard**: Follows a classic agricultural cycle, with low prices in March-April during peak winter-harvest arrivals, steadily rising to a peak in November due to festive demand.
- **Onions**: Exhibit extreme seasonality and volatility. Prices skyrocket during the winter supply gap (November-December) by up to 50% before crashing in May-June during the rabi harvest.

### 3. Jaipur District Premium
Comparing the Jaipur-region mandis (Jaipur and Chomu) to the statewide average shows that Jaipur acts as a primary consumption sink, maintaining a 2% price premium above the state average across all three tracked commodities.

## Limitations
- **Reporting Irregularities**: Daily reporting gaps exist for certain rural mandis on public holidays or crop off-seasons.
- **Quality Differences**: The dataset does not capture differences in moisture content or crop grade, which heavily impact transactional prices.
- **Descriptive Nature**: The patterns show correlations and seasonal behaviors, not causal factors like storage costs or fuel price impacts.
