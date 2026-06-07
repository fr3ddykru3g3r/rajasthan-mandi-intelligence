import { 
  getCleanedData, 
  getSeasonalityData, 
  getDispersionData, 
  getArrivalPriceCorrelation, 
  getJaipurCoMovement,
  MandiRecord
} from "../lib/mandiData";

function calculateMetrics() {
  const data = getCleanedData();
  console.log(`Total Cleaned Records: ${data.length}`);

  // 1. Calculate CV (Coefficient of Variation) by Commodity
  const commodities = ["Mustard", "Wheat", "Onion", "Bajra", "Tomato"];
  console.log("\n--- Coefficient of Variation (CV) by Commodity ---");
  for (const comm of commodities) {
    const commData = data.filter(r => r.commodity.toLowerCase() === comm.toLowerCase());
    if (commData.length === 0) {
        console.log(`${comm}: No records found`);
        continue;
    }
    const prices = commData.map(r => r.modal_price);
    const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
    const sqDiffs = prices.map(p => Math.pow(p - mean, 2));
    const variance = sqDiffs.reduce((a, b) => a + b, 0) / sqDiffs.length;
    const stdDev = Math.sqrt(variance);
    const cv = stdDev / mean;
    console.log(`${comm} - Count: ${commData.length}, Mean: ${mean.toFixed(2)}, StdDev: ${stdDev.toFixed(2)}, CV: ${cv.toFixed(4)}`);
  }

  // 2. Calculate Jaipur Premium by Commodity
  console.log("\n--- Jaipur District Premium vs State Avg (Excluding Jaipur) ---");
  for (const comm of commodities) {
    const commData = data.filter(r => r.commodity.toLowerCase() === comm.toLowerCase());
    if (commData.length === 0) continue;
    
    const jaipur = commData.filter(r => r.district.toLowerCase() === "jaipur");
    const nonJaipur = commData.filter(r => r.district.toLowerCase() !== "jaipur");
    
    if (jaipur.length === 0 || nonJaipur.length === 0) {
      console.log(`${comm}: Insufficient comparison data (Jaipur count: ${jaipur.length}, Non-Jaipur: ${nonJaipur.length})`);
      continue;
    }
    
    const jMean = jaipur.map(r => r.modal_price).reduce((a, b) => a + b, 0) / jaipur.length;
    const njMean = nonJaipur.map(r => r.modal_price).reduce((a, b) => a + b, 0) / nonJaipur.length;
    const premium = ((jMean - njMean) / njMean) * 100;
    console.log(`${comm} - Jaipur Mean: ${jMean.toFixed(2)}, Non-Jaipur Mean: ${njMean.toFixed(2)}, Premium: ${premium.toFixed(2)}%`);
  }

  // 3. Price Bands (90% percentile band or min-max range) by Commodity
  console.log("\n--- Price Bands (Min to Max) by Commodity ---");
  for (const comm of commodities) {
    const commData = data.filter(r => r.commodity.toLowerCase() === comm.toLowerCase());
    if (commData.length === 0) continue;
    
    const prices = commData.map(r => r.modal_price).sort((a, b) => a - b);
    const min = prices[0];
    const max = prices[prices.length - 1];
    
    // Let's also get the 10th and 90th percentiles for stable bands
    const p10 = prices[Math.floor(prices.length * 0.1)];
    const p90 = prices[Math.floor(prices.length * 0.9)];
    
    console.log(`${comm} - Min: ₹${min}, Max: ₹${max}, Stable Band (10th-90th): ₹${p10} - ₹${p90}`);
  }
}

calculateMetrics();
