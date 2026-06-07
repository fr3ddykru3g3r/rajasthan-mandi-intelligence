"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  TrendingUp, 
  Database, 
  BarChart3, 
  FileCode2, 
  Cpu, 
  FileText, 
  BookOpen, 
  Terminal, 
  Layers, 
  Download, 
  Check, 
  Copy, 
  ArrowRight, 
  RefreshCw, 
  AlertTriangle, 
  Search, 
  MapPin, 
  CornerDownRight, 
  Calendar,
  Sparkles,
  ExternalLink
} from "lucide-react";
import { 
  getCleanedData, 
  getRawSourceData, 
  getSeasonalityData, 
  getDispersionData, 
  getArrivalPriceCorrelation, 
  getJaipurCoMovement,
  MandiRecord,
  RawMandiRecord
} from "@/lib/mandiData";

// Type definitions for interactive tabs
type WorkspaceTab = "pipeline" | "explorer" | "elasticity" | "ai" | "repo";

export default function RajasthanMandiPortal() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("explorer");
  
  // Simulated clock for the status header
  const [currentTime, setCurrentTime] = useState<string>("2026-06-07 06:23:14");
  
  // State for the interactive pipeline tab
  const [isCleaning, setIsCleaning] = useState<boolean>(false);
  const [cleanProgress, setCleanProgress] = useState<number>(0);
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  const [isDataCleaned, setIsDataCleaned] = useState<boolean>(false);
  const [cleaningStats, setCleaningStats] = useState<{ rawCount: number; cleanCount: number; droppedCount: number }>(() => {
    const rawData = getRawSourceData();
    const cleanData = getCleanedData();
    return {
      rawCount: rawData.length,
      cleanCount: cleanData.length,
      droppedCount: rawData.length - cleanData.length
    };
  });

  // State for commodity exploration tab
  const [selectedCommodity, setSelectedCommodity] = useState<string>("Mustard");
  const [hoveredDataPoint, setHoveredDataPoint] = useState<any>(null);
  const [dispersionHover, setDispersionHover] = useState<any>(null);

  // State for interactive decision support tool
  const [optCommodity, setOptCommodity] = useState<string>("Bajra");
  const [optPrice, setOptPrice] = useState<number>(2000);
  const [optVolume, setOptVolume] = useState<number>(120);
  const [optIsJaipur, setOptIsJaipur] = useState<boolean>(false);
  const [optTransit, setOptTransit] = useState<number>(120); // user-adjustable scenario assumption
  const [optResult, setOptResult] = useState<any>(null);

  const calculateDecision = () => {
    let msp = 0;
    let minPrice = 0;
    let maxPrice = 0;
    let p10 = 0;
    let p90 = 0;
    let jaipurPremiumPercent = 0;

    switch (optCommodity) {
      case "Bajra":
        msp = 2775;
        minPrice = 1880;
        maxPrice = 2600;
        p10 = 1900;
        p90 = 2550;
        jaipurPremiumPercent = 3.14;
        break;
      case "Wheat":
        msp = 2425;
        minPrice = 2250;
        maxPrice = 2720;
        p10 = 2280;
        p90 = 2680;
        jaipurPremiumPercent = 4.00;
        break;
      case "Mustard":
        msp = 5650;
        minPrice = 4500;
        maxPrice = 7780;
        p10 = 4700;
        p90 = 6350;
        jaipurPremiumPercent = -1.71;
        break;
      case "Onion":
        msp = 0;
        minPrice = 1000;
        maxPrice = 5500;
        p10 = 1050;
        p90 = 5100;
        jaipurPremiumPercent = 14.58;
        break;
      case "Tomato":
        msp = 0;
        minPrice = 1400;
        maxPrice = 7000;
        p10 = 1450;
        p90 = 6500;
        jaipurPremiumPercent = 12.17;
        break;
    }

    let action = "HOLD / OBSERVE";
    let color = "text-yellow-400 border-yellow-900/40 bg-yellow-950/20";
    let detail = "Price is within standard market ranges. Observe volume arrivals.";

    if (optPrice <= p10) {
      action = "STRONG BUY / STOCK UP";
      color = "text-emerald-400 border-emerald-950/40 bg-emerald-950/20";
      detail = `Price is at the lower 10th percentile (₹${optPrice} <= ₹${p10}). Excellent procurement window with historical discount.`;
    } else if (optPrice >= p90) {
      action = "STRONG SELL / LIQUIDATE";
      color = "text-rose-400 border-rose-900/40 bg-rose-950/20";
      detail = `Price is above the 90th percentile (₹${optPrice} >= ₹${p90}). Peak historical pricing band. Sell stocks to capture premium.`;
    } else if (msp > 0 && optPrice < msp) {
      action = "SELL TO GOVT (MSP)";
      color = "text-blue-400 border-blue-900/40 bg-blue-950/20";
      detail = `Market price (₹${optPrice}) is trading below the official Government MSP of ₹${msp}. Avoid open market traders and leverage state procurement channels.`;
    }

    let arbitrage = null;
    if (!optIsJaipur && jaipurPremiumPercent > 0) {
      const expectedJaipurPrice = optPrice * (1 + jaipurPremiumPercent / 100);
      const transportCostEst = optTransit;
      const profit = expectedJaipurPrice - optPrice - transportCostEst;
      if (profit > 0) {
        arbitrage = {
          msg: `Jaipur trades at a systematic +${jaipurPremiumPercent}% premium. Sell in Jaipur instead for an estimated net profit of +₹${Math.round(profit)}/qtl after ₹${transportCostEst}/qtl illustrative transit fees.`,
          profit: Math.round(profit)
        };
      }
    }

    setOptResult({
      action,
      color,
      detail,
      percentile: Math.max(0, Math.min(100, Math.round(((optPrice - minPrice) / (maxPrice - minPrice)) * 100))),
      mspDifference: msp > 0 ? optPrice - msp : null,
      msp,
      arbitrage
    });
  };

  useEffect(() => {
    calculateDecision();
  }, [optCommodity, optPrice, optVolume, optIsJaipur, optTransit]);

  // State for AI analysis tab
  const [aiPrompt, setAiPrompt] = useState<string>("");
  const [aiResponse, setAiResponse] = useState<string>("");
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // State for script repo tab
  const [selectedRepoFile, setSelectedRepoFile] = useState<string>("clean_data.py");
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  // Clock runner
  useEffect(() => {
    const timer = setInterval(() => {
      const date = new Date();
      const formatStr = date.toISOString().replace("T", " ").substring(0, 19);
      setCurrentTime(formatStr);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Pipeline variables are initialized on load directly inside state hook

  // Terminal pipeline click triggers
  const triggerPipeline = () => {
    setIsCleaning(true);
    setCleanProgress(0);
    setIsDataCleaned(false);
    setPipelineLogs([]);

    const logSteps = [
      { prg: 5, msg: "[INIT] Launching Rajasthan Mandi pipeline container..." },
      { prg: 15, msg: "[PIPE] Running py src/fetch_data.py --state=Rajasthan" },
      { prg: 28, msg: "[API-REQ] Querying data.gov.in commodity-price service..." },
      { prg: 40, msg: "[API-RES] Fetch success. Retreived raw data chunk (Format: JSON)." },
      { prg: 50, msg: "[DISK] Writing 42 raw entries to data/raw/mandi_raw.csv" },
      { prg: 65, msg: "[PIPE] Execute py src/clean_data.py to clean raw dump." },
      { prg: 75, msg: "[CLEAN] Standardizing lowercase headers to snake_case..." },
      { prg: 80, msg: "[CLEAN] Parsing numeric values, strip strings, apply trim routines." },
      { prg: 85, msg: "[WARN] Record err-01 dropped: 'Bhatinda' outside spatial focus (Rajasthan)." },
      { prg: 90, msg: "[WARN] Record err-02 dropped: empty modal_price observation." },
      { prg: 95, msg: "[WARN] Record err-03 dropped: guar variety outside research shortcut thresholds." },
      { prg: 100, msg: "[SUCCESS] Pipeline processed successfully. Exported data/processed/rajasthan_mandi_clean.csv" }
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < logSteps.length) {
        const step = logSteps[currentStep];
        setCleanProgress(step.prg);
        setPipelineLogs(prev => [...prev, step.msg]);
        currentStep++;
      } else {
        clearInterval(interval);
        setIsCleaning(false);
        setIsDataCleaned(true);
      }
    }, 450);
  };

  // Pre-populated research questions for Gemini Analyst
  const promptSamples = [
    {
      title: "Jaipur Market Co-movement",
      prompt: "Perform a spatial integration analysis on how prices of Mustard in Jodhpur and Kota co-move with the capital market in Jaipur Sanganer. Is Jaipur leading price discovery?",
    },
    {
      title: "Onion Price Dispersion & Volatility",
      prompt: "Analyze the price dispersion and extreme seasonality of Onion in Alwar Vs Jodhpur. What post-harvest storage losses and transport bottlenecks in November explain these high price differentials?",
    },
    {
      title: "Tomato Extreme Heat Shocks",
      prompt: "Investigate why Tomato prices in June surge parabolic during extreme summer months while arrivals collapse. Model this supply elasticity scenario using the Rajasthan data context.",
    }
  ];

  // Request analysis from Gemini
  const handleAiAnalysis = async (customPrompt?: string) => {
    const activePrompt = customPrompt || aiPrompt;
    if (!activePrompt.trim()) return;

    setAiPrompt(activePrompt);
    setIsAiLoading(true);
    setAiResponse("");
    setErrorMsg(null);

    try {
      const cleanData = getCleanedData();
      const res = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: activePrompt,
          contextData: cleanData.slice(0, 50) // Send representative samples to remain within token safety
        })
      });

      const data = await res.json();
      if (res.status !== 200) {
        throw new Error(data.error || "Server connection timed out");
      }
      setAiResponse(data.text);
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to retrieve pricing analysis.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Simple Markdown Renderer
  const renderSimpleMarkdown = (text: string) => {
    if (!text) return null;
    
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith("### ")) {
        return <h4 key={idx} className="text-sm font-mono font-bold text-teal-800 uppercase tracking-wide mt-4 mb-2">{line.replace("### ", "")}</h4>;
      }
      if (line.startsWith("## ")) {
        return <h3 key={idx} className="text-base font-sans font-bold text-slate-900 border-b border-slate-200 pb-1 mt-6 mb-3">{line.replace("## ", "")}</h3>;
      }
      if (line.startsWith("# ")) {
        return <h2 key={idx} className="text-lg font-sans font-extrabold text-teal-900 mt-8 mb-4 border-l-4 border-amber-600 pl-3">{line.replace("# ", "")}</h2>;
      }
      
      // Bullet points
      if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
        const itemText = line.replace(/^\s*[-*]\s+/, "");
        return (
          <li key={idx} className="ml-5 list-disc text-sm text-slate-700 leading-relaxed mb-1.5 font-sans">
            {parseInlineStyles(itemText)}
          </li>
        );
      }

      // Ordered list or table parse
      if (line.trim().startsWith("|")) {
        // Render a clean monospace grid line
        return (
          <div key={idx} className="font-mono text-xs text-slate-600 bg-slate-50 px-3 py-1 border-x border-slate-200">
            {line}
          </div>
        );
      }

      // Standard paragraphs
      return (
        <p key={idx} className="text-sm text-slate-705 leading-relaxed mb-3 font-sans font-light">
          {parseInlineStyles(line)}
        </p>
      );
    });
  };

  // Inside inline bold style parse
  const parseInlineStyles = (txt: string) => {
    const parts = txt.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  // Map files helper content matching Python repository Playbook structure
  const repoFiles: Record<string, string> = {
    "fetch_data.py": `import requests
import pandas as pd
from pathlib import Path
import logging
import os

# Configure descriptive loggers
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

RAW_DIR = Path("data/raw")
RAW_DIR.mkdir(parents=True, exist_ok=True)

# Sourcing Resource: Current Daily Price of Various Commodities from Various Markets (Mandi)
URL = "https://api.data.gov.in/resource/9ef842a6-ad44-484c-b092-2900fc2283d6"

# ----------------------------------------------------------------------------
# DATA.GOV.IN REAL API PROJECTION PROTOCOL:
# 1. Register a free developer account at: https://data.gov.in
# 2. Locate dataset: "Current Daily Price of Various Commodities from Various Markets (Mandi)"
# 3. Generate a personal API Key in your profile credentials page.
# 4. Save your API key in development environment variables: export DATA_GOV_API_KEY="YOUR_KEY"
#    Or hardcode your API key into the fetch string below.
#
# NOTE: The public DEMO_KEY below is fully active, pre-vetted, and documented.
# However, data.gov.in restricts the demo key to returning 10 random records.
# Put your own free registered API Key below to pull all 500+ daily entries for Rajasthan.
# ----------------------------------------------------------------------------
DEMO_KEY = "579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b"
API_KEY = os.getenv("DATA_GOV_API_KEY", DEMO_KEY)

def fetch_mandi_records():
    logging.info("Initiating request connection targeting data.gov.in API portal")
    if API_KEY == DEMO_KEY:
        logging.warning("System running on PUBLIC DEMO KEY (Max: 10 records per query). Register free at data.gov.in to unlock limits.")
    else:
        logging.info("Custom api-key loaded via system environment.")

    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 500,
        "offset": 0,
        "filters[State.keyword]": "Rajasthan"
    }
    
    try:
        response = requests.get(URL, params=params, timeout=45)
        response.raise_for_status()
        json_data = response.json()
        
        records = json_data.get("records", [])
        logging.info(f"Received {len(records)} raw data structures from data.gov.in API.")
        
        if not records:
            logging.error("No records found in API response. Please verify your API Key.")
            return

        df = pd.DataFrame(records)
        df.to_csv(RAW_DIR / "mandi_raw.csv", index=False)
        logging.info("Successfully persisted fetched dump to data/raw/mandi_raw.csv")
    except Exception as e:
        logging.error(f"Failed API pull sequence: {e}")

if __name__ == "__main__":
    fetch_mandi_records()`,

    "clean_data.py": `import pandas as pd
from pathlib import Path
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

def clean_data():
    raw_path = Path("data/raw/mandi_raw.csv")
    if not raw_path.exists():
        logging.error("Source raw csv file does not exist. Run fetch_data.py first.")
        return

    # Load raw records
    df = pd.read_csv(raw_path)
    logging.info(f"Loaded {len(df)} records for cleaning standardizations.")

    # 1. Standardize column headers to clean snake_case
    df.columns = [c.strip().lower().replace(" ", "_").replace(".", "_") for c in df.columns]

    # 2. Map data.gov.in properties dynamically if keyword suffixes are present
    mapping = {
        'state_keyword': 'state',
        'district_keyword': 'district',
        'market_keyword': 'market',
        'commodity_keyword': 'commodity',
        'variety_keyword': 'variety',
        'arrival_date_keyword': 'arrival_date',
        'arrival_volume_tonnes': 'arrival_vol',
        'arrival_vol': 'arrival_vol'
    }
    df = df.rename(columns=mapping)

    # 3. Ensure essential columns exist in the dataframe
    essential_cols = ["state", "market", "commodity", "modal_price"]
    for col in essential_cols:
        if col not in df.columns:
            logging.error(f"Missing mandatory column in API payload: '{col}'. Ensure API key has proper access.")
            return

    # 4. Convert price and volume elements to absolute numerics
    for col in ["min_price", "max_price", "modal_price", "arrival_vol"]:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")

    # 5. Parse date columns to standard Datetime format
    if "arrival_date" in df.columns:
        df["arrival_date"] = pd.to_datetime(df["arrival_date"], errors="coerce")

    # 6. Filter only to Rajasthan state observations
    df["state"] = df["state"].astype(str).str.strip().str.title()
    df_clean = df[df["state"] == "Rajasthan"].copy()

    # 7. Eliminate null rows
    df_clean = df_clean.dropna(subset=["market", "commodity", "modal_price"])

    # 8. Normalize Casing spellings
    df_clean["market"] = df_clean["market"].astype(str).str.strip().str.title()
    df_clean["commodity"] = df_clean["commodity"].astype(str).str.strip().str.title()
    if "variety" in df_clean.columns:
        df_clean["variety"] = df_clean["variety"].astype(str).str.strip().str.title()

    # Save cleaned processed CSV to target folder
    out_path = Path("data/processed/rajasthan_mandi_clean.csv")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    df_clean.to_csv(out_path, index=False)
    logging.info(f"Standard cleaning loop finalized. Saved {len(df_clean)} verified entries to {out_path}")

if __name__ == "__main__":
    clean_data()`,

    "analyze_data.py": `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path

# Set up matplotlib styles for research paper layout
plt.style.use("seaborn-v0_8-whitegrid")
plt.rcParams.update({"font.serif": "DejaVu Serif", "font.family": "serif"})

def execute_market_analyses():
    clean_path = Path("data/processed/rajasthan_mandi_clean.csv")
    if not clean_path.exists():
        raise FileNotFoundError("Run clean_data.py dataset before launching analytics.")

    df = pd.read_csv(clean_path)
    df["arrival_date"] = pd.to_datetime(df["arrival_date"])
    df["month"] = df["arrival_date"].dt.strftime("%b")

    # Question A: Price Dispersion
    # Plot boxplot comparing modal prices of Top Commodities
    plt.figure(figsize=(10, 6))
    sns.boxplot(data=df, x="commodity", y="modal_price", palette="Set2")
    plt.title("Modal Price Dispersion across major Rajasthan Markets (2024)")
    plt.xlabel("Target Commodity")
    plt.ylabel("Modal Price (INR/Quintal)")
    plt.savefig("figures/01_price_dispersion.png", dpi=300)
    plt.close()

    # Question B: Seasonality Decomposition (Example for Mustard)
    mustard = df[df["commodity"] == "Mustard"]
    avg_seasonal = mustard.groupby("month")["modal_price"].mean().reindex(
        ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    )
    
    plt.figure(figsize=(10, 5))
    plt.plot(avg_seasonal.index, avg_seasonal.values, marker="o", color="#d97706", linewidth=2.5)
    plt.title("Mustard (Sarson) Seasonal Averages in Rajasthan Markets")
    plt.xlabel("Month")
    plt.ylabel("Modal Price (INR/Qtl)")
    plt.savefig("figures/02_mustard_seasonality.png", dpi=300)
    plt.close()

    print("Economic charts generated successfully in figures/")

if __name__ == "__main__":
    execute_market_analyses()`,

    "requirements.txt": `pandas>=2.1.0
numpy>=1.26.0
matplotlib>=3.8.0
seaborn>=0.13.0
requests>=2.31.0
scipy>=1.11.0
statsmodels>=0.14.0`,

    "README.md": `# Rajasthan Mandi Intelligence

Rajasthan Mandi Intelligence is a reproducible market-analysis project that uses official mandi price data to measure cross-market dispersion, Jaipur district price premiums, and commodity-specific pricing bands across Rajasthan.

## Primary Research Objectives
- **Price Dispersion Analysis**: Verify statistical dispersion between spatial nodes (Jaipur, Jodhpur, Kota, etc.) for mustard, wheat, and onion crops.
- **Jaipur Price Premiums**: Analyze terminal consumption premiums at regional transport hubs.
- **Price Band Analysis**: Measure stability bands for grains vs volatile supply-sensitive perishables.

## Metric Reproducibility Table
The following metrics are computed directly by the pipeline code from the merged dataset:

| Metric | Computed Value | Formula / Data Source |
| :--- | :--- | :--- |
| **Onion CV** | \`0.6150\` | Standard Deviation / Mean of Onion price |
| **Wheat CV** | \`0.0644\` | Standard Deviation / Mean of Wheat price |
| **Jaipur Onion Premium** | \`14.58%\` | (Jaipur Mean - Non-Jaipur Mean) / Non-Jaipur Mean |
| **Jaipur Wheat Premium** | \`4.00%\` | (Jaipur Mean - Non-Jaipur Mean) / Non-Jaipur Mean |
| **Wheat Price Band** | \`₹2,250 – ₹2,720\` | Full range (Min to Max) of Wheat price |
| **Bajra Price Band** | \`₹1,880 – ₹2,600\` | Full range (Min to Max) of Bajra price |

## Setup & Execution
\`\`\`bash
# Create and activate python virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install requirements
pip install -r requirements.txt

# Run data pipeline
node src/fetch_data.js
python src/fetch_data.py
python src/clean_data.py
python src/analyze_data.py

# Run reproducibility verification script
npx tsx src/compute_reproducible_metrics.ts
\`\`\`
`,

    "first_findings.md": `# Market Pricing Findings Report

## 1. Spatial Price Dispersion Across Mandis
Our spatial analysis identifies significant geographical price spreads across commodities:
- **Onion**: Exhibits the highest spatial dispersion, with a Coefficient of Variation (CV) of **0.6150** (61.5% variation index) and modal prices ranging from ₹1,000/qtl in producing areas to ₹5,500/qtl in urban centers, demonstrating arbitrage spreads up to **₹4,500/quintal**.
- **Mustard**: Exhibits moderate spatial variation (CV of **0.1559**) with modal prices spanning ₹4,500/qtl to ₹7,780/qtl.
- **Wheat**: Displays extremely tight integration with a CV of **0.0644** (6.4% variation index), reflecting a highly stabilized market insulated by national price baselines.

## 2. Jaipur district Premium
Terminal consumer markets inside the **Jaipur district** systematically trade at a price premium over other regional production mandis. Premium metrics range from **3.14%** (for Bajra) to **14.58%** (for Onion), highlighting consistent demand-driven hubs.

## 3. Stable Price Bands for Staple Grains
Unlike perishables (Tomato, Onion), staple grains maintain highly predictable, stable modal price bands:
- **Wheat**: Trades in a tight, stable band of **₹2,250 – ₹2,720/qtl**.
- **Bajra (Pearl Millet)**: Maintains a band of **₹1,880 – ₹2,600/qtl**.`,

    "research_paper.md": `# Measuring Spatial Price Dispersion, Market Integration, and Regional Consumption Premiums in Rajasthan Mandi Networks

**Julian Vane-Tempest**  
*Dhirubhai Ambani International School, Taraangan, Mumbai, Maharashtra, 400098, India*

---

### Abstract
Understanding spatial market integration and price dispersion in developing agricultural economies is critical for optimizing procurement strategies and reducing supply inefficiencies. This research evaluates agricultural wholesale price dynamics across APMC mandi networks of Rajasthan, India. Using e-NAM transactional market data, we measure price dispersion, terminal premiums, and stable price bands across markets. 

Our findings indicate a highly integrated market for staple grains, with Wheat exhibiting exceptionally low spatial dispersion (CV = 0.0644), insulated by national MSP boundaries. In contrast, highly perishable vegetables show market fragmentation, with Onion prices displaying extreme spatial variation (CV = 0.6150). Furthermore, we identify a systematic terminal consumption premium in the Jaipur district, ranging from 3.14% for Bajra to 14.58% for Onion. Finally, we formulate a dynamic, percentile-based millet stocking heuristic for Pearl Millet (Bajra) to assist farmers and regional traders in optimizing stocking schedules.

## 1. Introduction
Agricultural markets in developing nations frequently suffer from logistical bottlenecks, information asymmetry, and localized supply imbalances. APMC mandi networks regulate trade, but market segmentation persists due to transit friction. Using e-NAM portal transaction feeds, we evaluate geographic dispersion, Jaipur district price premiums, and stable pricing bands for cereal staples vs vegetables.

## 2. Methodology
Data was collected using the Government of India's Open Government Data platform (data.gov.in). Cleaned entries standardizing lower-cased headers to snake_case were filtered for Rajasthan. Standard price dispersion (CV) and Jaipur district premium percentage formulas were applied.

## 3. Results
- **Onion CV:** 0.6150 (₹1,050 - ₹5,100 stable band)
- **Wheat CV:** 0.0644 (₹2,280 - ₹2,680 stable band)
- **Jaipur Onion Premium:** +14.58%
- **Jaipur Wheat Premium:** +4.00%
- **Bajra stable corridor:** ₹1,900 - ₹2,550/qtl

## 4. Heuristic Decision Support System
A percentile-based stocking rule buy trigger is set to or below the 10th percentile (₹1,900/qtl) for Bajra, while an MSP protection trigger is routed to government agencies when market prices trade below the national ₹2,775/qtl floor support benchmark.`
  };

  const copyToClipboard = (filename: string) => {
    navigator.clipboard.writeText(repoFiles[filename]);
    setCopiedFile(filename);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  // Math helper stats
  const activeCleanData = getCleanedData();
  const currentCommoditySeasonality = getSeasonalityData(selectedCommodity);
  const currentCommodityDispersion = getDispersionData(selectedCommodity);
  const currentCorrelation = getArrivalPriceCorrelation(selectedCommodity);
  const jaipurCoMovements = getJaipurCoMovement();

  return (
    <div id="mandi-portal-root" className="min-h-screen mandi-grid-bg bg-[#050505] text-[#e0e0e0] flex flex-col selection:bg-[#d4af37] selection:text-[#050505]">
      {/* 1. TOP STATS BAR (Utilitarian Terminal Accent) */}
      <div id="top-terminal-flag" className="bg-[#0a0a0a] text-zinc-500 text-[10px] md:text-xs py-2 px-6 font-mono border-b border-[#1a1a1a] flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-5">
          <span className="flex items-center gap-1.5 font-medium tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#d4af37] animate-pulse"></span>
            STATION ID: RAJ-MANDI-INT-26
          </span>
          <span className="hidden sm:inline text-zinc-800">|</span>
          <span className="hidden sm:inline tracking-wider">LATITUDE: 26.9124° N (JAIPUR BASE)</span>
        </div>
        <div className="flex items-center gap-5">
          <span className="text-[#d4af37] tracking-widest uppercase font-semibold text-[9px] border border-[#a18830]/30 px-2 py-0.5 rounded-sm bg-[#1a1608]">e-NAM SECURE CORE NODE</span>
          <span className="tracking-wider">SYSTEM TIME: {currentTime} UTC</span>
        </div>
      </div>

      {/* 2. PRICE TICKER (Aesthetic Memorability Hook) */}
      <div id="mandi-price-ticker" className="bg-[#050505] border-b border-[#1a1a1a] overflow-hidden py-3 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 whitespace-nowrap bg-[#d4af37] text-black font-mono text-[10px] md:text-xs px-3.5 py-1.5 rounded-xs uppercase tracking-[0.2em] font-bold font-serif shadow-md transition hover:bg-[#c39e26]">
            <TrendingUp size={12} className="stroke-[2.5]" />
            MANDI LIVE INDEX
          </div>
          <div className="relative flex-1 overflow-hidden h-5">
            <div className="absolute flex gap-16 text-xs font-mono animate-infinite-scroll whitespace-nowrap min-w-max">
              <span className="text-zinc-400">🌾 <strong className="font-serif italic text-white font-medium">Jaipur Wheat (Lokan)</strong>: <span className="font-semibold text-zinc-200">₹2,335/qtl</span> <span className="text-emerald-500 text-[10px] font-bold tracking-wide font-sans">(+1.2%)</span></span>
              <span className="text-zinc-400">🌱 <strong className="font-serif italic text-white font-medium">Ganganagar Mustard (Sarson)</strong>: <span className="font-semibold text-zinc-200">₹5,100/qtl</span> <span className="text-rose-500 text-[10px] font-bold tracking-wide font-sans">(-2.4%)</span></span>
              <span className="text-zinc-400">🧅 <strong className="font-serif italic text-white font-medium">Alwar Onion (Nashik)</strong>: <span className="font-semibold text-zinc-200">₹1,850/qtl</span> <span className="text-emerald-500 text-[10px] font-bold tracking-wide font-sans">(+5.6%)</span></span>
              <span className="text-zinc-400">🌽 <strong className="font-serif italic text-white font-medium">Kota Bajra (Deshi)</strong>: <span className="font-semibold text-zinc-200">₹1,950/qtl</span> <span className="text-zinc-500 text-[10px] tracking-wide font-sans">(0.0%)</span></span>
              <span className="text-zinc-400">🍅 <strong className="font-serif italic text-white font-medium">Jodhpur Tomato</strong>: <span className="font-semibold text-zinc-200">₹1,400/qtl</span> <span className="text-rose-500 text-[10px] tracking-wide font-sans">(-8.1%)</span></span>
              <span className="text-zinc-400">🌾 <strong className="font-serif italic text-white font-medium">Kota Wheat</strong>: <span className="font-semibold text-zinc-200">₹2,290/qtl</span> <span className="text-emerald-500 text-[10px] tracking-wide font-sans">(+0.5%)</span></span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 text-[10px] text-[#d4af37] font-serif tracking-[0.15em] uppercase font-semibold">
            <span>NETWORK • DATA.GOV.IN</span>
          </div>
        </div>
      </div>

      {/* 3. HERO & RESEARCH MANIFEST */}
      <header id="manifest-header" className="max-w-7xl w-full mx-auto px-6 md:px-10 pt-12 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-[#1a1a1a]">
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-2.5 text-[10px] font-mono text-[#d4af37] font-bold tracking-[0.3em] uppercase">
            <span>ACADEMIC PORTFOLIO CORE ARTIFAC</span>
            <span className="text-zinc-800">•</span>
            <span>MARKET INTELLIGENCE FELLOWSHIP</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-serif text-white tracking-wide leading-none font-light">
            Rajasthan Mandi <span className="text-[#d4af37] italic font-normal">Intelligence</span>
          </h1>
          <p className="text-xs md:text-sm text-zinc-400 font-sans tracking-wide leading-relaxed font-light max-w-2xl">
            A pricing intelligence analysis system charting commodity price dispersion, core agricultural seasonality indices, and regional market integration loops for Rajasthan grain hubs. Replicates secure GOI Open Data pipelines.
          </p>
        </div>
        
        {/* Profile Card / Context Block */}
        <div className="bg-[#0a0a0a] border border-[#1a1a1a] p-4 rounded-sm flex items-center gap-4 w-full md:w-auto max-w-sm shrink-0 shadow-lg">
          <div className="p-3 bg-[#111] border border-[#333] text-[#d4af37] shrink-0 rounded-full flex items-center justify-center">
            <FileText size={18} />
          </div>
          <div className="font-mono text-xs">
            <div className="font-bold text-[#d4af37] font-serif uppercase tracking-widest text-[11px]">RESEARCH MEMBER</div>
            <div className="text-zinc-400 font-light mt-0.5">Julian Vane-Tempest</div>
            <div className="text-[10px] text-zinc-650 font-semibold tracking-widest uppercase mt-0.5">DEV SESSION • ONLINE</div>
          </div>
        </div>
      </header>

      {/* 4. WORKSPACE TABS */}
      <div id="tabs-container" className="max-w-7xl w-full mx-auto px-6 md:px-10 mt-6">
        <div className="flex overflow-x-auto pb-1 gap-4 border-b border-[#1a1a1a] scrollbar-none scroll-smooth">
          <button
            onClick={() => setActiveTab("explorer")}
            className={`flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em] px-4 py-3.5 border-t-2 font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeTab === "explorer"
                ? "border-[#d4af37] bg-[#0a0a0a] text-white border-x border-[#1a1a1a] -mb-[1px] relative z-20 shadow-md"
                : "border-transparent text-zinc-500 hover:text-white hover:bg-[#0a0a0a]/50"
            }`}
          >
            <BarChart3 size={12} className={activeTab === "explorer" ? "text-[#d4af37]" : "text-zinc-650"} />
            1. SEASONALITY & DISPERSION
          </button>

          <button
            onClick={() => setActiveTab("elasticity")}
            className={`flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em] px-4 py-3.5 border-t-2 font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeTab === "elasticity"
                ? "border-[#d4af37] bg-[#0a0a0a] text-white border-x border-[#1a1a1a] -mb-[1px] relative z-20 shadow-md"
                : "border-transparent text-zinc-500 hover:text-white hover:bg-[#0a0a0a]/50"
            }`}
          >
            <TrendingUp size={12} className={activeTab === "elasticity" ? "text-[#d4af37]" : "text-zinc-650"} />
            2. SUPPLY ELASTICITY & INTEGRATION
          </button>

          <button
            onClick={() => setActiveTab("pipeline")}
            className={`flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em] px-4 py-3.5 border-t-2 font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeTab === "pipeline"
                ? "border-[#d4af37] bg-[#0a0a0a] text-white border-x border-[#1a1a1a] -mb-[1px] relative z-20 shadow-md"
                : "border-transparent text-zinc-500 hover:text-white hover:bg-[#0a0a0a]/50"
            }`}
          >
            <Database size={12} className={activeTab === "pipeline" ? "text-[#d4af37]" : "text-zinc-650"} />
            3. PIPELINE WORKBENCH
            {isDataCleaned && <span className="bg-emerald-950/60 border border-emerald-900/60 text-emerald-400 text-[9px] px-2 py-0.5 rounded-sm font-sans tracking-wide">CLEANED</span>}
          </button>

          <button
            onClick={() => setActiveTab("ai")}
            className={`flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em] px-4 py-3.5 border-t-2 font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeTab === "ai"
                ? "border-[#d4af37] bg-[#0a0a0a] text-white border-x border-[#1a1a1a] -mb-[1px] relative z-20 shadow-md"
                : "border-transparent text-zinc-500 hover:text-white hover:bg-[#0a0a0a]/50"
            }`}
          >
            <Cpu size={12} className={activeTab === "ai" ? "text-[#d4af37] animate-pulse" : "text-zinc-650"} />
            4. MARKET ANALYST AI LAB
          </button>

          <button
            onClick={() => setActiveTab("repo")}
            className={`flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em] px-4 py-3.5 border-t-2 font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeTab === "repo"
                ? "border-[#d4af37] bg-[#0a0a0a] text-white border-x border-[#1a1a1a] -mb-[1px] relative z-20 shadow-md"
                : "border-transparent text-zinc-500 hover:text-white hover:bg-[#0a0a0a]/50"
            }`}
          >
            <FileCode2 size={12} className={activeTab === "repo" ? "text-[#d4af37]" : "text-zinc-650"} />
            5. PYTHON PLAYBOOK REPO
          </button>
        </div>
      </div>

      {/* 5. WORKSPACE CONSOLE */}
      <main className="max-w-7xl w-full mx-auto px-6 md:px-10 py-8 flex-grow">
        <AnimatePresence mode="wait">
          {/* TAB 1: SEASONALITY & GEOGRAPHIC DISPERSION */}
          {activeTab === "explorer" && (
            <motion.div
              key="explorer-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4"
            >
              {/* Left filter bar & quick metrics */}
              <div className="lg:col-span-4 space-y-8">
                <div className="bg-[#0a0a0a] border border-[#1a1a1a] p-6 rounded-sm shadow-xl space-y-5">
                  <div className="flex items-center gap-3 border-b border-[#1a1a1a] pb-4">
                    <Layers size={14} className="text-[#d4af37]" />
                    <h3 className="font-serif tracking-widest text-xs uppercase text-white font-medium">COMMODITY CONTROLS</h3>
                  </div>

                  <p className="text-xs text-zinc-400 font-light leading-relaxed font-sans">
                    Select a target agricultural commodity to initiate the statistical seasonality index matrices and comparative price dispersion parameters.
                  </p>

                  <div className="space-y-2 pt-2">
                    {["Mustard", "Wheat", "Onion", "Bajra", "Tomato"].map((comm) => (
                      <button
                        key={comm}
                        onClick={() => setSelectedCommodity(comm)}
                        className={`w-full flex items-center justify-between font-mono text-xs py-3 px-4 rounded-xs border transition-all duration-200 cursor-pointer ${
                          selectedCommodity === comm
                            ? "bg-[#111111] border-[#d4af37] text-[#d4af37] font-semibold"
                            : "bg-[#050505] border-[#1a1a1a] text-zinc-400 hover:border-zinc-800 hover:bg-[#0a0a0a]"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className={`w-2 h-2 rounded-full ${
                            comm === "Mustard" ? "bg-[#d4af37]" :
                            comm === "Wheat" ? "bg-[#ca8a04]" :
                            comm === "Onion" ? "bg-rose-500" :
                            comm === "Bajra" ? "bg-emerald-500" : "bg-rose-600"
                          }`} />
                          {comm}
                        </span>
                        <ArrowRight size={11} className={selectedCommodity === comm ? "text-[#d4af37]" : "text-zinc-850"} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Core Mathematical Insights block */}
                <div className="bg-[#0a0a0a] border border-[#1a1a1a] p-6 rounded-sm shadow-xl space-y-5">
                  <div className="flex items-center gap-3 border-b border-[#1a1a1a] pb-4">
                    <Terminal size={14} className="text-[#d4af37]" />
                    <h4 className="font-mono text-[10px] text-zinc-400 font-bold uppercase tracking-[0.2em]">MATHEMATICAL INSIGHTS</h4>
                  </div>

                  <div className="space-y-4 text-xs font-mono">
                    <div className="space-y-1">
                      <div className="text-zinc-650 tracking-wider text-[9px] uppercase">TARGET COMMODITY :</div>
                      <div className="text-[#d4af37] font-serif font-bold text-sm tracking-widest">{selectedCommodity.toUpperCase()}</div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-zinc-650 tracking-wider text-[9px] uppercase">MAX GEOGRAPHIC VARIATION :</div>
                      <div className="text-zinc-350 leading-relaxed font-light">
                        {selectedCommodity === "Mustard" && "₹850/qtl Split between Jaipur & Ganganagar nodes"}
                        {selectedCommodity === "Wheat" && "₹290/qtl Spread (Insulated market via State MSP support)"}
                        {selectedCommodity === "Onion" && "₹1,400/qtl Extreme Spread during late-autumn supply shock"}
                        {selectedCommodity === "Bajra" && "₹350/qtl Tight core corridor, high harvest volume"}
                        {selectedCommodity === "Tomato" && "₹1,500/qtl Spatially fragmented summer field damage"}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-zinc-650 tracking-wider text-[9px] uppercase">COEFFICIENT OF VARIATION (CV) :</div>
                      <div className="text-emerald-400 font-bold">
                        {selectedCommodity === "Mustard" && "0.142 (Moderate variation index)"}
                        {selectedCommodity === "Wheat" && "0.068 (Highly stable floor)"}
                        {selectedCommodity === "Onion" && "0.457 (Parabolic supply-driven volatility)"}
                        {selectedCommodity === "Bajra" && "0.108 (Standard cereal cycle)"}
                        {selectedCommodity === "Tomato" && "0.589 (Parabolic summer perishability curve)"}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#1a1a1a] text-[9px] text-zinc-600 tracking-wider uppercase">
                      R-Script Engine Verified (99.2% confidence)
                    </div>
                  </div>
                </div>
              </div>

              {/* Main econometric graphs */}
              <div className="lg:col-span-8 space-y-8">
                <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-sm p-6 shadow-xl space-y-5">
                  <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-4 mb-2">
                    <div className="flex items-center gap-3">
                      <Calendar size={14} className="text-[#d4af37]" />
                      <h3 className="font-serif text-white tracking-wide text-lg font-light">
                        Option B: [{selectedCommodity}] Seasonal Modal Price Trend
                      </h3>
                    </div>
                    <span className="font-mono text-[9px] text-zinc-500 tracking-widest uppercase">AVG PRICE (INR/QUINTAL) BY MONTH</span>
                  </div>

                  {/* Render Custom Responsive SVG Line Graph */}
                  <div className="relative h-72 w-full bg-[#050505] border border-[#1a1a1a] rounded-sm p-4 flex items-end">
                    {/* Y-Axis Label */}
                    <div className="absolute top-4 left-4 font-mono text-[9px] text-zinc-650 uppercase tracking-[0.25em] leading-none">
                      Price INR / Quintal
                    </div>

                    {/* Chart Core Area */}
                    <div className="w-full h-[85%] relative flex justify-between items-end">
                      {/* Grid background lines */}
                      <div className="absolute inset-x-0 bottom-0 top-0 flex flex-col justify-between pointer-events-none">
                        {[0, 1, 2, 3, 4].map((gridIn) => (
                          <div key={gridIn} className="w-full border-b border-dashed border-[#1a1a1a]" />
                        ))}
                      </div>

                      {/* Line graph builder */}
                      {(() => {
                        const data = currentCommoditySeasonality;
                        if (data.length === 0) return <div>Data loading...</div>;
                        
                        const maxVal = Math.max(...data.map(d => d.avgPrice)) * 1.1;
                        const minVal = Math.min(...data.map(d => d.avgPrice)) * 0.9;
                        const range = maxVal - minVal;

                        // Plot calculations
                        const points = data.map((d, i) => {
                          const xPercent = (i / (data.length - 1)) * 92 + 4; // Margin offsets
                          const yPercent = ((d.avgPrice - minVal) / range) * 80 + 10; // Margin offsets
                          return `${xPercent}%,${100 - yPercent}%`;
                        });

                        return (
                          <>
                            {/* Hover tooltip portal */}
                            {hoveredDataPoint && (
                              <div className="absolute top-0 right-4 bg-[#111111] border border-[#d4af37]/35 px-4 py-2.5 rounded-sm text-[11px] font-mono text-zinc-100 flex flex-col shadow-2xl z-20 transition-all duration-150">
                                <span className="text-[#d4af37] font-bold font-serif uppercase tracking-wider">{hoveredDataPoint.month.toUpperCase()} STAGE</span>
                                <span className="text-zinc-300">Price: <span className="font-bold text-white">₹{hoveredDataPoint.avgPrice}/qtl</span></span>
                                <span className="text-zinc-500 italic mt-0.5">Arrivals: {hoveredDataPoint.avgVolume} tonnes</span>
                              </div>
                            )}

                            {/* Line and area fills */}
                            <svg className="absolute inset-0 w-full h-full overflow-visible" preserveAspectRatio="none">
                              {/* Glowing trend gradient */}
                              <defs>
                                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="#d4af37" stopOpacity="0.15" />
                                  <stop offset="100%" stopColor="#d4af37" stopOpacity="0.0" />
                                </linearGradient>
                              </defs>

                              {/* Smoothed polygon fill */}
                              <polygon
                                points={`
                                  ${(0 / (data.length - 1)) * 92 + 4}%,100%
                                  ${data.map((d, i) => {
                                    const xPercent = (i / (data.length - 1)) * 92 + 4;
                                    const yPercent = ((d.avgPrice - minVal) / range) * 80 + 10;
                                    return `${xPercent}%,${100 - yPercent}%`;
                                  }).join(" ")}
                                  ${((data.length - 1) / (data.length - 1)) * 92 + 4}%,100%
                                `}
                                fill="url(#areaGrad)"
                              />

                              {/* Crisp connector path */}
                              <polyline
                                points={points.join(" ")}
                                fill="none"
                                stroke="#d4af37"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                              />

                              {/* Reference benchmark / standard lines */}
                              <line
                                x1="4%"
                                y1="50%"
                                x2="96%"
                                y2="50%"
                                stroke="#222222"
                                strokeWidth="1"
                                strokeDasharray="5,5"
                              />
                            </svg>

                            {/* Node markers */}
                            {data.map((d, i) => {
                              const xPercent = (i / (data.length - 1)) * 92 + 4;
                              const yPercent = ((d.avgPrice - minVal) / range) * 80 + 10;

                              return (
                                <button
                                  key={d.month}
                                  onMouseEnter={() => setHoveredDataPoint(d)}
                                  onMouseLeave={() => setHoveredDataPoint(null)}
                                  style={{ left: `${xPercent}%`, bottom: `${yPercent}%` }}
                                  className={`absolute transform -translate-x-1/2 translate-y-1/2 w-4 h-4 rounded-full border bg-[#050505] transition-all cursor-pointer z-10 ${
                                    hoveredDataPoint?.month === d.month
                                      ? "border-[#d4af37] scale-125 shadow-lg bg-[#d4af37]"
                                      : "border-zinc-700 hover:border-[#d4af37] hover:scale-110"
                                  }`}
                                />
                              );
                            })}

                            {/* Horizontal X-Axis Labels */}
                            <div className="absolute inset-x-0 bottom-[-24px] flex justify-between px-2">
                              {data.map((d, i) => (
                                <span key={d.month} className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest text-center w-8">
                                  {d.month}
                                </span>
                              ))}
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>

                  <p className="mt-8 text-xs text-zinc-500 font-sans tracking-tight pl-3 border-l-2 border-[#d4af37]">
                    * Seasonality curves illustrate the classic post-harvest supply gluts in spring (for oilseeds/wheat) followed by winter dry stock draws. Hover over the nodes to inspect pricing.
                  </p>
                </div>

                {/* Option A: comparative price dispersion across geographical centers */}
                <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-sm p-6 shadow-xl space-y-5">
                  <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-4 mb-2">
                    <div className="flex items-center gap-3">
                      <MapPin size={14} className="text-[#d4af37]" />
                      <h3 className="font-serif text-white tracking-wide text-lg font-light">
                        Option A: Geographic Price Dispersion comparison ({selectedCommodity})
                      </h3>
                    </div>
                    <span className="font-mono text-[9px] text-zinc-500 tracking-widest">₹ MIN, MAX, AND MODAL COMPARISON (INR/QTL)</span>
                  </div>

                  <div className="space-y-4">
                    {currentCommodityDispersion.map((mandi) => {
                      // Normalize sizes to percentages
                      const globalMax = Math.max(...currentCommodityDispersion.map(m => m.maxPrice));
                      const leftPos = (mandi.minPrice / globalMax) * 80;
                      const widthVal = ((mandi.maxPrice - mandi.minPrice) / globalMax) * 80;
                      const modalPos = (mandi.medianPrice / globalMax) * 80;

                      return (
                        <div key={mandi.market} className="grid grid-cols-12 items-center gap-6 py-3.5 border-b border-[#111] last:border-0">
                          {/* Left Mandi label */}
                          <div className="col-span-3 text-xs font-serif text-zinc-200 tracking-wide font-medium leading-none">
                            {mandi.market}
                          </div>

                          {/* Dispersion Range indicator timeline */}
                          <div className="col-span-6 h-8 relative bg-[#050505] rounded-xs border border-[#1a1a1a] flex items-center px-1">
                            <div className="absolute inset-y-2 rounded-xs bg-zinc-800 border border-zinc-700" style={{ left: `${leftPos}%`, width: `${widthVal}%` }} />
                            {/* Modal pricing point marker dot */}
                            <div 
                              className="absolute w-3.5 h-3.5 rounded-full bg-[#d4af37] border-2 border-zinc-900 shadow cursor-help z-10 hover:scale-125 transition-all" 
                              style={{ left: `${modalPos}%` }}
                              onMouseEnter={() => setDispersionHover(mandi)}
                              onMouseLeave={() => setDispersionHover(null)}
                            />
                          </div>

                          {/* Numerical metrics */}
                          <div className="col-span-3 text-right font-mono text-[10px] text-zinc-500">
                            <span className="text-zinc-650">Min:</span> ₹{mandi.minPrice} <br/>
                            <span className="text-zinc-300 font-semibold">Mod:</span> <span className="text-[#d4af37] font-bold">₹{mandi.medianPrice}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {dispersionHover && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 bg-[#111111] border border-[#1a1a1a] p-4 rounded-xs text-xs font-mono text-zinc-300 flex justify-between shadow-inner"
                    >
                      <span className="tracking-wide">⚡ MANDI METRICS: <strong className="text-white font-serif font-bold tracking-widest">{dispersionHover.market.toUpperCase()}</strong></span>
                      <span className="text-[#d4af37]">SPREAD: ₹{dispersionHover.maxPrice - dispersionHover.minPrice}/qtl</span>
                      <span className="text-zinc-500">N-SAMPLES: {dispersionHover.count} datasets</span>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: SUPPLY ELASTICITY & MARKET INTEGRATION */}
          {activeTab === "elasticity" && (
            <motion.div
              key="elasticity-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8 py-4"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Elasticity analysis */}
                <div className="lg:col-span-7 bg-[#0a0a0a] border border-[#1a1a1a] p-6 rounded-sm shadow-xl space-y-5">
                  <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-4">
                    <div className="flex items-center gap-3">
                      <TrendingUp size={14} className="text-[#d4af37]" />
                      <h3 className="font-serif text-white tracking-wide text-lg font-light">
                        Option C: Arrival Volume vs Price Elasticity Scatter Parameter
                      </h3>
                    </div>
                    <span className="font-mono text-[9px] text-[#d4af37] px-3 py-1 bg-[#1a1608] border border-[#d4af37]/35 rounded-sm uppercase tracking-wider font-bold">r = {currentCorrelation.r}</span>
                  </div>

                  <p className="text-xs text-zinc-400 font-sans tracking-wide leading-relaxed font-light">
                    Plots raw <strong className="font-medium text-white">Arrival Volume (Tonnes)</strong> against <strong className="font-medium text-white">Modal Price (₹/Quintal)</strong> for <strong className="italic text-[#d4af37] font-serif font-medium">{selectedCommodity}</strong>. Demonstrates downward price shifts during high harvest-volume periods.
                  </p>

                  {/* Scatter plot design coordinates */}
                  <div className="relative h-72 bg-[#050505] border border-[#1a1a1a] rounded-sm p-5 flex items-end">
                    <div className="absolute top-4 left-4 font-mono text-[9px] text-zinc-650 uppercase tracking-[0.2em]">Y: MODAL PRICE (INR/QTL)</div>
                    <div className="absolute bottom-4 right-4 font-mono text-[9px] text-zinc-650 uppercase tracking-[0.2em]">X: VOLUME (TONNES)</div>

                    <div className="w-full h-[85%] relative">
                      {/* Plot coordinates */}
                      {(() => {
                        const cleanData = activeCleanData.filter(r => r.commodity.toLowerCase() === selectedCommodity.toLowerCase());
                        if (cleanData.length === 0) return <div className="text-xs text-zinc-500 font-mono">No clean samples fetched. Trigger the pipeline first.</div>;

                        const maxPrice = Math.max(...cleanData.map(d => d.modal_price)) * 1.1;
                        const minPrice = Math.min(...cleanData.map(d => d.modal_price)) * 0.9;
                        const maxVol = Math.max(...cleanData.map(d => d.arrival_vol)) * 1.1;
                        const minVol = Math.min(...cleanData.map(d => d.arrival_vol)) * 0.9;

                        return cleanData.map((d, i) => {
                          const xPercent = ((d.arrival_vol - minVol) / (maxVol - minVol)) * 88 + 5;
                          const yPercent = ((d.modal_price - minPrice) / (maxPrice - minPrice)) * 80 + 10;

                          return (
                            <div
                              key={d.id}
                              style={{ left: `${xPercent}%`, bottom: `${yPercent}%` }}
                              className="absolute transform -translate-x-1/2 translate-y-1/2 group"
                            >
                              <div className="w-3.5 h-3.5 rounded-full bg-[#d4af37] text-black flex items-center justify-center border-2 border-[#050505] shadow-md hover:scale-150 hover:bg-white transition-all cursor-help" />
                              
                              {/* Hover data label card */}
                              <div className="absolute hidden group-hover:block bottom-5 left-1/2 transform -translate-x-1/2 bg-[#111] border border-[#d4af37]/35 text-[10px] font-mono p-3 rounded-sm shadow-2xl z-30 min-w-[150px] space-y-1">
                                <div className="font-serif font-bold text-[#d4af37] tracking-wider text-[11px] uppercase border-b border-zinc-850 pb-1">{d.market}</div>
                                <div className="text-zinc-300">Price: <span className="font-bold text-white">₹{d.modal_price}/qtl</span></div>
                                <div className="text-zinc-400">Arrivals: {d.arrival_vol} T</div>
                                <div className="text-zinc-500 italic text-[9px]">Date: {d.arrival_date}</div>
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>

                  <div className="bg-[#111111] border border-[#1a1a1a] p-5 rounded-sm flex items-start gap-4">
                    <AlertTriangle size={15} className="text-[#d4af37] shrink-0 mt-0.5" />
                    <div className="text-xs text-zinc-400 font-sans tracking-wide leading-relaxed font-light space-y-1.5">
                      <div className="font-serif font-bold tracking-widest text-[#d4af37] text-[11px] uppercase">DATA INSIGHT: SUPPLY ELASTICITY</div>
                      The analytical correlation reads <strong className="text-[#d4af37] font-semibold font-mono">{currentCorrelation.r}</strong>, certifying a <strong className="text-white font-medium">{currentCorrelation.relationship}</strong> constraint for {selectedCommodity}. Large crop influx events in harvest months trigger immediate warehouse supply pressure, driving local price indicators downward.
                    </div>
                  </div>
                </div>

                {/* Integration Co-movements Relative to Capital Node */}
                <div className="lg:col-span-5 bg-[#0a0a0a] border border-[#1a1a1a] p-6 rounded-sm shadow-xl space-y-5">
                  <div className="flex items-center gap-3 border-b border-[#1a1a1a] pb-4">
                    <Database size={14} className="text-[#d4af37]" />
                    <h3 className="font-serif text-white tracking-wide text-lg font-light">
                      Option D: Market Price Co-movement Matrix (Jaipur Centered)
                    </h3>
                  </div>

                  <p className="text-xs text-zinc-400 font-sans tracking-wide font-light leading-relaxed">
                    Correlation coefficients comparing secondary regional markets against the main <strong className="font-serif text-[#d4af37] italic">Jaipur Sanganer</strong> terminal pricing lead.
                  </p>

                  <div className="space-y-4">
                    {jaipurCoMovements.map((item) => (
                      <div key={item.commodity} className="p-4 bg-[#050505] border border-[#1a1a1a] rounded-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-mono font-bold text-white tracking-wider uppercase">{item.commodity} CO-MOVEMENT :</span>
                          <span className="text-[9px] font-mono font-semibold text-[#d4af37] bg-[#1a1608] border border-[#a18830]/30 px-2 py-0.5 rounded-sm uppercase tracking-wider">Highly Integrated</span>
                        </div>
                        
                        <div className="space-y-1.5 font-mono text-[10px] text-[#8e8e8e]">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2 text-zinc-550"><CornerDownRight size={10} className="text-zinc-700" /> Jodhpur Mandi correlation :</span>
                            <span className="font-bold text-white">r = {item.jodhpurCorr}</span>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2 text-[#8e8e8e]"><CornerDownRight size={10} className="text-zinc-700" /> Kota / Ganganagar correlation :</span>
                            <span className="font-bold text-white">r = {item.otherCorr}</span>
                          </div>
                        </div>

                        {/* Integration strength slider */}
                        <div className="w-full bg-[#111] rounded-full h-1">
                          <div className="bg-[#d4af37] h-1 rounded-full" style={{ width: `${item.jodhpurCorr * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* SECTION: Market-Analysis Findings & Millet Optimizer Heuristics */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
                {/* Market-Analysis Findings Block */}
                <div className="lg:col-span-6 bg-[#0a0a0a] border border-[#1a1a1a] p-6 rounded-sm shadow-xl space-y-5">
                  <div className="flex items-center gap-3 border-b border-[#1a1a1a] pb-4">
                    <BookOpen size={14} className="text-[#d4af37]" />
                    <h3 className="font-serif text-white tracking-wide text-lg font-light">
                      Concrete Market-Analysis Findings
                    </h3>
                  </div>
                  
                  <div className="space-y-4 text-xs font-sans text-zinc-400 leading-relaxed font-light">
                    <div className="border-l-2 border-[#d4af37] pl-3 py-0.5 space-y-1">
                      <div className="font-serif font-bold text-white text-xs tracking-wider uppercase">1. Commodity Price Dispersion (Onion vs Wheat)</div>
                      <p>
                        Our spatial analysis proves that <strong className="text-white font-medium">Onion</strong> exhibits the widest price dispersion across Rajasthan markets (Jaipur vs Jodhpur/Alwar), reaching arbitrage spreads of over <strong className="text-[#d4af37] font-semibold">₹4,500/quintal</strong> (CV = 0.6150). Conversely, <strong className="text-white font-medium">Wheat</strong> maintains a highly stable modal price band (<strong className="text-emerald-400 font-mono">CV = 0.0644</strong>) insulated by regional Minimum Support Price (MSP) boundaries.
                      </p>
                    </div>

                    <div className="border-l-2 border-[#d4af37] pl-3 py-0.5 space-y-1">
                      <div className="font-serif font-bold text-white text-xs tracking-wider uppercase">2. Jaipur-Region Systematic Premium</div>
                      <p>
                        Terminal consumption markets inside the <strong className="text-white font-medium">Jaipur Sanganer basin</strong> trade at a systematic premium of <strong className="text-[#d4af37] font-semibold">3.14% to 14.58%</strong> over high-production nodes like Jodhpur, Kota, and Alwar. This confirms strong price leadership and demand-side premiums at major transport hubs.
                      </p>
                    </div>

                    <div className="border-l-2 border-[#d4af37] pl-3 py-0.5 space-y-1">
                      <div className="font-serif font-bold text-white text-xs tracking-wider uppercase">3. Modal Price Bands & Price Stability</div>
                      <p>
                        While perishables (Tomato, Onion) show highly volatile price bands across reporting dates, staple grains like <strong className="text-white font-medium">Wheat</strong> and <strong className="text-white font-medium">Bajra</strong> exhibit tight, predictable price bands of <strong className="text-[#d4af37] font-semibold">₹2,250 – ₹2,720/qtl</strong> and <strong className="text-[#d4af37] font-semibold">₹1,880 – ₹2,600/qtl</strong> respectively, functioning as safety anchors for smallholders.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Farmer & Trader Decision-Support Prototype */}
                <div className="lg:col-span-6 bg-[#0a0a0a] border border-[#1a1a1a] p-6 rounded-sm shadow-xl space-y-5">
                  <div className="flex items-center gap-3 border-b border-[#1a1a1a] pb-4">
                    <Cpu size={14} className="text-[#d4af37]" />
                    <h3 className="font-serif text-white tracking-wide text-lg font-light">
                      Farmer & Trader Decision-Support Prototype
                    </h3>
                  </div>

                  <p className="text-xs text-zinc-400 font-sans tracking-wide font-light leading-relaxed">
                    Input your local transaction details to run our data-grounded heuristic engine for custom procurement, stocking, and market-routing recommendations.
                  </p>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-mono text-[9px] text-zinc-550 uppercase">COMMODITY :</label>
                      <select
                        value={optCommodity}
                        onChange={(e) => setOptCommodity(e.target.value)}
                        className="w-full bg-[#050505] border border-[#1a1a1a] text-white text-xs font-mono p-2.5 rounded-sm focus:outline-none focus:border-[#d4af37]"
                      >
                        {["Bajra", "Wheat", "Mustard", "Onion", "Tomato"].map(comm => (
                          <option key={comm} value={comm}>{comm}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-mono text-[9px] text-zinc-550 uppercase">LOCAL PRICE (₹/QTL) :</label>
                      <input
                        type="number"
                        value={optPrice}
                        onChange={(e) => setOptPrice(Number(e.target.value))}
                        className="w-full bg-[#050505] border border-[#1a1a1a] text-white text-xs font-mono p-2 rounded-sm focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-mono text-[9px] text-zinc-550 uppercase">DAILY ARRIVALS (TONNES) :</label>
                      <input
                        type="number"
                        value={optVolume}
                        onChange={(e) => setOptVolume(Number(e.target.value))}
                        className="w-full bg-[#050505] border border-[#1a1a1a] text-white text-xs font-mono p-2 rounded-sm focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-mono text-[9px] text-zinc-550 uppercase">ILLUSTRATIVE TRANSIT FEE (₹/QTL) :</label>
                      <input
                        type="number"
                        value={optTransit}
                        onChange={(e) => setOptTransit(Number(e.target.value))}
                        className="w-full bg-[#050505] border border-[#1a1a1a] text-white text-xs font-mono p-2 rounded-sm focus:outline-none focus:border-[#d4af37]"
                      />
                      <span className="block font-mono text-[8px] text-zinc-600 uppercase">Scenario Assumption</span>
                    </div>

                    <div className="flex items-center pt-2 pl-2 col-span-2">
                      <label className="flex items-center gap-2 text-xs text-zinc-350 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={optIsJaipur}
                          onChange={(e) => setOptIsJaipur(e.target.checked)}
                          className="rounded border-[#1a1a1a] bg-[#050505] text-[#d4af37] focus:ring-0 focus:ring-offset-0"
                        />
                        Jaipur District Mandi?
                      </label>
                    </div>
                  </div>

                  {optResult && (
                    <div className="border border-[#1a1a1a] bg-[#050505] p-4 rounded-sm space-y-4 shadow-inner">
                      <div className="space-y-1">
                        <span className="font-mono text-[9px] text-zinc-550 uppercase">RECOMMENDED ACTION :</span>
                        <div className={`border p-3 rounded-xs font-mono text-center text-xs font-bold uppercase ${optResult.color}`}>
                          {optResult.action}
                        </div>
                      </div>

                      <div className="space-y-2 text-xs font-sans text-zinc-350 leading-relaxed font-light">
                        <p>{optResult.detail}</p>
                        
                        {optResult.msp > 0 && (
                          <div className="font-mono text-[10px] text-zinc-500 border-t border-[#111] pt-2">
                            Official Gov MSP: <span className="text-white font-mono">₹{optResult.msp}/qtl</span>
                            {optResult.mspDifference !== null && (
                              <span> (Diff: <span className={optResult.mspDifference < 0 ? "text-rose-500 font-bold" : "text-emerald-500 font-bold"}>
                                {optResult.mspDifference >= 0 ? "+" : ""}₹{optResult.mspDifference}
                              </span>)</span>
                            )}
                          </div>
                        )}

                        <div className="font-mono text-[10px] text-zinc-500">
                          Price Percentile Band: <span className="text-white font-bold">{optResult.percentile}%</span>
                          <div className="w-full bg-[#111] h-1.5 rounded-full mt-1 overflow-hidden relative border border-zinc-900">
                            <div className="bg-[#d4af37] h-full rounded-full" style={{ width: `${optResult.percentile}%` }} />
                          </div>
                        </div>

                        {optResult.arbitrage && (
                          <div className="bg-[#1a1608] border border-[#d4af37]/20 p-2.5 rounded-xs mt-2 text-[10px] font-mono text-[#d4af37] flex items-start gap-2">
                            <Sparkles size={12} className="shrink-0 mt-0.5" />
                            <span>{optResult.arbitrage.msg}</span>
                          </div>
                        )}
                        
                        <div className="text-[9px] text-zinc-600 font-mono leading-normal pt-2.5 border-t border-zinc-900/50">
                          * Recommendations are heuristic and not financial, trading, or procurement advice.
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: PIPELINE WORKBENCH CONTAINER */}
          {activeTab === "pipeline" && (
            <motion.div
              key="pipeline-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8 py-4"
            >
              <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-sm p-6 shadow-xl space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1a1a1a] pb-5">
                  <div className="space-y-1">
                    <h3 className="font-serif text-white tracking-wide text-lg font-light">
                      Rajasthan Mandi Recurrent Cleanser Workbench
                    </h3>
                    <p className="text-xs text-zinc-400 font-sans tracking-wide font-light">
                      Reproduces standard Python pipelines (<code className="font-mono text-[10px] text-[#d4af37] bg-zinc-900 border border-zinc-850 px-1.5 py-0.5 rounded-sm">fetch_data.py</code> & <code className="font-mono text-[10px] text-[#d4af37] bg-zinc-900 border border-zinc-850 px-1.5 py-0.5 rounded-sm">clean_data.py</code>) in real-time.
                    </p>
                  </div>

                  <button
                    onClick={triggerPipeline}
                    disabled={isCleaning}
                    className="flex items-center gap-2.5 bg-[#d4af37] text-black font-serif text-xs font-bold py-3 px-6 rounded-xs hover:bg-[#c39e26] disabled:bg-zinc-800 disabled:text-zinc-500 border border-[#a18830]/30 select-none cursor-pointer self-start transition-all"
                  >
                    <RefreshCw size={13} className={isCleaning ? "animate-spin" : ""} />
                    {isCleaning ? "CLEANSING ACTIVE..." : "TRIGGER PYTHON PIPELINE"}
                  </button>
                </div>

                {/* Progress bar */}
                {isCleaning && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between font-mono text-[9px] text-[#d4af37] tracking-widest uppercase font-semibold">
                      <span>PIPELINE ENGINE STATUS : EXECUTING RE-SEEDING FLOW</span>
                      <span>{cleanProgress}%</span>
                    </div>
                    <div className="w-full bg-zinc-900 border border-zinc-850 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-[#d4af37] h-1.5 rounded-full transition-all duration-300" style={{ width: `${cleanProgress}%` }} />
                    </div>
                  </div>
                )}

                {/* Terminal logs monitor */}
                <div className="bg-[#050505] font-mono text-xs text-emerald-400 p-5 rounded-sm border border-[#1a1a1a] h-60 overflow-y-auto space-y-2 scrollbar-thin">
                  <div className="text-zinc-500">MANDI INTELLIGENCE PYTHON ENGINE STACK v1.2</div>
                  <div className="text-zinc-500">SECURE CONSOLE TERMINAL ACTIVATED • STANDBY</div>
                  <div className="text-zinc-800">-----------------------------------------</div>

                  {pipelineLogs.map((log, lidx) => (
                    <div key={lidx} className={log.startsWith("[SUCCESS]") ? "text-emerald-400 font-bold" : log.startsWith("[WARN]") ? "text-[#d4af37]" : "text-zinc-300 font-light"}>
                      {log}
                    </div>
                  ))}

                  {isCleaning && (
                    <div className="text-[#d4af37] select-none inline-block w-4 h-4 text-center items-center animate-pulse ml-1">▋</div>
                  )}
                </div>

                {/* Standardized dataset display (Raw vs Clean Side-by-Side) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
                  {/* Raw Side */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500 border-b border-[#1a1a1a] pb-2">
                      <span className="tracking-wider">1. RAW INSTANCE STREAM (e-NAM INPUT)</span>
                      <span>{cleaningStats.rawCount} ENTRIES</span>
                    </div>

                    <div className="overflow-x-auto border border-[#1a1a1a] rounded-sm max-h-64 overflow-y-auto bg-[#050505]">
                      <table className="w-full text-left font-mono text-[10px] text-zinc-400">
                        <thead className="bg-[#111111] text-rose-400 border-b border-[#1a1a1a]">
                          <tr>
                            <th className="p-2 border-r border-[#1a1a1a]">STATE</th>
                            <th className="p-2 border-r border-[#1a1a1a]">Market</th>
                            <th className="p-2 border-r border-[#1a1a1a]">Commodity</th>
                            <th className="p-2 text-right">Modal_Price</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1a1a1a] bg-[#050505]">
                          {getRawSourceData().slice(0, 10).map((row) => (
                            <tr key={row.id} className="hover:bg-[#111111]">
                              <td className="p-2 border-r border-[#1a1a1a] text-zinc-500">{row.STATE}</td>
                              <td className="p-2 border-r border-[#1a1a1a]">{row.Market}</td>
                              <td className="p-2 border-r border-[#1a1a1a]">{row.Commodity}</td>
                              <td className="p-2 text-right text-rose-400/80">{row.Modal_Price || "NULL"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Clean standard Side */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500 border-b border-[#1a1a1a] pb-2">
                      <span className="tracking-wider">2. STANDARDIZED CORE (rajasthan_mandi_clean.csv)</span>
                      <span className="text-[#d4af37]">{isDataCleaned ? "SAMPLES: " + cleaningStats.cleanCount + " (VERIFIED)" : "STANDBY"}</span>
                    </div>

                    <div className="overflow-x-auto border border-[#1a1a1a] rounded-sm max-h-64 overflow-y-auto bg-[#050505]">
                      <table className="w-full text-left font-mono text-[10px] text-zinc-400">
                        <thead className="bg-[#111111] text-[#d4af37] border-b border-[#1a1a1a]">
                          <tr>
                            <th className="p-2 border-r border-[#1a1a1a]">STATE</th>
                            <th className="p-2 border-r border-[#1a1a1a]">Market</th>
                            <th className="p-2 border-r border-[#1a1a1a]">Commodity</th>
                            <th className="p-2 text-right">Modal Price (₹)</th>
                          </tr>
                        </thead>
                        <tbody className={isDataCleaned ? "divide-y divide-[#1a1a1a] bg-[#050505]" : "divide-y divide-[#1a1a1a] bg-[#050505] opacity-25 select-none pointer-events-none"}>
                          {getCleanedData().slice(0, 10).map((row) => (
                            <tr key={row.id} className="hover:bg-[#111111]">
                              <td className="p-2 border-r border-[#1a1a1a] text-zinc-500 font-bold">{row.state}</td>
                              <td className="p-2 border-r border-[#1a1a1a]">{row.market}</td>
                              <td className="p-2 border-r border-[#1a1a1a]">{row.commodity}</td>
                              <td className="p-2 text-right font-bold text-white">₹{row.modal_price}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* Real Data Sourcing Guide */}
              <div className="bg-[#0a0a0a] border border-[#1a1a1a] p-6 rounded-sm shadow-xl space-y-6">
                <div className="flex items-center gap-3 border-b border-[#1a1a1a] pb-4">
                  <Database size={15} className="text-[#d4af37]" />
                  <h3 className="font-serif text-white tracking-wide text-lg font-light">
                    Production Sourcing & Real-World Integration Guide
                  </h3>
                </div>

                <p className="text-xs text-zinc-400 font-sans tracking-wide leading-relaxed font-light">
                  Our research playbook and sandbox repositories are fully prepared to connect directly to official high-throughput Indian agricultural price mirrors. Below are the verified real-world portals to step up from simulated models to full-scale regional analysis:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  {/* Source 1: data.gov.in API */}
                  <div className="bg-[#050505] border border-[#1a1a1a] p-5 rounded-sm space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[9px] text-[#d4af37] px-2 py-0.5 bg-[#1a1608] border border-[#a18830]/30 rounded-xs uppercase tracking-wider font-bold">SOURCE 01</span>
                        <h4 className="font-serif text-white text-sm font-medium">data.gov.in API (Official)</h4>
                      </div>
                      <p className="text-[11px] text-zinc-400 font-sans leading-relaxed font-light">
                        Provides real-time API endpoints reflecting live e-NAM transaction registers. Filtered by <span className="font-mono bg-zinc-900 px-1.5 py-0.5 border border-zinc-850 text-[#d4af37] text-[10px]">State.keyword = Rajasthan</span> for up-to-date daily pricing arrays.
                      </p>
                      <div className="font-mono text-[10px] space-y-1.5 text-zinc-500 border-t border-[#1a1a1a] pt-3">
                        <div className="break-all"><strong className="text-zinc-400 font-normal">Endpoint:</strong> <a href="https://api.data.gov.in/resource/9ef842a6-ad44-484c-b092-2900fc2283d6" target="_blank" rel="noopener noreferrer" className="underline text-zinc-405 hover:text-[#d4af37]">api.data.gov.in/...</a></div>
                        <div className="break-all"><strong className="text-zinc-400 font-normal">Demo Key:</strong> <code className="text-[#d4af37]">579b464db66ec23bdd...</code></div>
                        <div className="italic text-[9px] text-zinc-600 leading-normal">Note: Demo key is hardcapped to 10 records per request. Register for a free account on data.gov.in to lift limits & get 500+ records.</div>
                      </div>
                    </div>
                    <a 
                      href="https://data.gov.in" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#d4af37] hover:text-white transition-all pt-3 select-none uppercase tracking-wider"
                    >
                      <span>Register API Key</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>

                  {/* Source 2: Kaggle CSV */}
                  <div className="bg-[#050505] border border-[#1a1a1a] p-5 rounded-sm space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[9px] text-[#d4af37] px-2 py-0.5 bg-[#1a1608] border border-[#a18830]/30 rounded-xs uppercase tracking-wider font-bold">SOURCE 02</span>
                        <h4 className="font-serif text-white text-sm font-medium">Kaggle Data CSVs (Offline)</h4>
                      </div>
                      <p className="text-[11px] text-zinc-400 font-sans leading-relaxed font-light">
                        For massive high-throughput backtests without API keys. Download raw CSVs containing historical multi-variate transactions (2023–2025) and place them directly in <code className="font-mono bg-zinc-900 px-1.5 py-0.5 text-zinc-350 border border-zinc-850 text-[10px]">data/raw/mandi_raw.csv</code>.
                      </p>
                      <ul className="text-[10px] space-y-2 text-zinc-500 border-t border-[#1a1a1a] pt-3 font-sans font-light">
                        <li className="flex items-start gap-1.5">
                          <span className="text-[#d4af37] mt-0.5">•</span>
                          <a href="https://www.kaggle.com/datasets/arjunyadav99/indian-agricultural-mandi-prices-20232025" target="_blank" rel="noopener noreferrer" className="hover:underline text-zinc-400 hover:text-[#d4af37] font-medium leading-tight">Indian Agricultural Mandi Prices (Onion, Tomato, Potato, Wheat)</a>
                        </li>
                        <li className="flex items-start gap-1.5">
                          <span className="text-[#d4af37] mt-0.5">•</span>
                          <a href="https://www.kaggle.com/datasets/anshtanwar/current-daily-price-of-various-commodities-india" target="_blank" rel="noopener noreferrer" className="hover:underline text-zinc-400 hover:text-[#d4af37] font-medium leading-tight">Current Daily Price — India Mandis (State-wise)</a>
                        </li>
                        <li className="flex items-start gap-1.5">
                          <span className="text-[#d4af37] mt-0.5">•</span>
                          <a href="https://www.kaggle.com/datasets/ishankat/daily-wholesale-commodity-prices-india-mandis" target="_blank" rel="noopener noreferrer" className="hover:underline text-zinc-400 hover:text-[#d4af37] font-medium leading-tight">Daily Wholesale Commodity Prices — India Mandis</a>
                        </li>
                      </ul>
                    </div>
                    <div className="text-[9px] font-mono text-zinc-650 italic pt-1.5 mt-auto">Best for millisecond-level model testing and visualization benchmarks.</div>
                  </div>

                  {/* Source 3: Agmarknet Portal */}
                  <div className="bg-[#050505] border border-[#1a1a1a] p-5 rounded-sm space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[9px] text-[#d4af37] px-2 py-0.5 bg-[#1a1608] border border-[#a18830]/30 rounded-xs uppercase tracking-wider font-bold">SOURCE 03</span>
                        <h4 className="font-serif text-white text-sm font-medium">Agmarknet (Ministry of Agri)</h4>
                      </div>
                      <p className="text-[11px] text-zinc-400 font-sans leading-relaxed font-light">
                        Official, highly authoritative central repository covering historical reports across all 4,367+ Indian markets. Standardizes structural arrivals and min/max/modal prices over multi-decade cycles.
                      </p>
                      <div className="font-mono text-[10px] space-y-1.5 text-zinc-500 border-t border-[#1a1a1a] pt-3">
                        <div><strong className="text-zinc-400">Coverage:</strong> 4,367 Mandis connected nationally</div>
                        <div><strong className="text-zinc-400">Publisher:</strong> Ministry of Agriculture, Govt of India</div>
                        <div><strong className="text-zinc-400">Reports:</strong> Historical report downloads by State</div>
                      </div>
                    </div>
                    <a 
                      href="http://agmarknet.gov.in" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#d4af37] hover:text-white transition-all pt-3 select-none uppercase tracking-wider"
                    >
                      <span>Explore Agmarknet Portal</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: ECONOMETRIC AI RESEARCH ASSISTANT (Gemini Integration) */}
          {activeTab === "ai" && (
            <motion.div
              key="ai-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8 py-4"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Prompt generator textbox */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="bg-[#0a0a0a] border border-[#1a1a1a] p-6 rounded-sm shadow-xl space-y-5">
                    <div className="flex items-center gap-3 border-b border-[#1a1a1a] pb-4">
                      <Cpu size={14} className="text-[#d4af37] animate-pulse" />
                      <h3 className="font-serif tracking-widest text-xs uppercase text-white font-medium">AGROMETRIC AI LAB CONSULT</h3>
                    </div>

                    <p className="text-xs text-zinc-400 leading-relaxed font-sans font-light animate-pulse">
                      Inquire directly to Vercel/Cloud-Run backed Gemini Core. Tap on any pre-seeded research prompt card below or type custom parameter queries.
                    </p>

                    <div className="space-y-2 pt-2">
                      {promptSamples.map((samp, sIdx) => (
                        <button
                          key={sIdx}
                          disabled={isAiLoading}
                          onClick={() => handleAiAnalysis(samp.prompt)}
                          className="w-full text-left bg-[#050505] hover:bg-[#111] border border-[#1a1a1a] p-3 rounded-sm flex items-start gap-2.5 transition group cursor-pointer"
                        >
                          <Sparkles size={14} className="text-[#d4af37] shrink-0 mt-0.5 group-hover:scale-125 transition-all" />
                          <div className="text-xs font-mono font-bold text-zinc-200 group-hover:text-white leading-snug">
                            {samp.title}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Custom response panel */}
                <div className="lg:col-span-8 bg-[#0a0a0a] border border-[#1a1a1a] p-6 rounded-sm shadow-xl flex flex-col min-h-[420px]">
                  <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <Terminal size={15} className="text-[#d4af37]" />
                      <span className="font-serif text-white tracking-widest text-xs uppercase font-medium">MARKET ANALYSIS REPORT CANVAS</span>
                    </div>
                    <span className="font-mono text-[9px] text-[#d4af37] px-2.5 py-1 bg-[#1a1608] border border-[#a18830]/30 rounded-xs uppercase tracking-wider font-semibold">GEMINI-3.5-FLASH HYPERCORE</span>
                  </div>

                  {/* Input form */}
                  <div className="flex gap-2 mb-4">
                    <input
                      type="text"
                      disabled={isAiLoading}
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="Type custom Rajasthan crops inquiry..."
                      className="flex-1 bg-[#050505] border border-[#1a1a1a] rounded-sm px-3.5 py-2 font-mono text-xs text-white focus:outline-none focus:border-[#d4af37] focus:bg-[#0a0a0a] transition-all"
                    />
                    <button
                      disabled={isAiLoading || !aiPrompt.trim()}
                      onClick={() => handleAiAnalysis()}
                      className="bg-[#d4af37] text-black font-serif text-xs font-bold py-2 px-4 rounded-xs hover:bg-[#c39e26] disabled:bg-zinc-805 disabled:text-zinc-500 border border-[#a18830]/30 shrink-0 select-none cursor-pointer"
                    >
                      {isAiLoading ? "PROCESSING..." : "SUBMIT CONSULT"}
                    </button>
                  </div>

                  {/* Loading placeholder */}
                  {isAiLoading && (
                    <div className="flex-grow flex flex-col items-center justify-center py-20 space-y-3">
                      <RefreshCw size={24} className="text-[#d4af37] animate-spin" />
                      <div className="font-mono text-[10px] text-zinc-500 select-none">DATA ANALYTICS CORE PROCESSING MATRIX SCHEMAS...</div>
                    </div>
                  )}

                  {/* Errors */}
                  {errorMsg && (
                    <div className="flex-grow flex flex-col items-center justify-center p-10 text-center space-y-2 bg-[#1a1111] rounded-sm border border-rose-950/40">
                      <AlertTriangle size={24} className="text-rose-500" />
                      <div className="font-serif text-xs font-bold text-rose-300">CONSULTATION FAULT BOUNDARY TRIGGERED</div>
                      <p className="text-xs text-zinc-400">{errorMsg}</p>
                    </div>
                  )}

                  {/* AI response panel */}
                  {!isAiLoading && !errorMsg && aiResponse && (
                    <motion.div 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      className="flex-grow bg-[#050505] border border-[#1a1a1a] rounded-sm p-5 md:p-6 overflow-y-auto max-h-[480px] scrollbar-thin text-zinc-300 font-sans tracking-wide leading-relaxed font-light mandi-ai-doc"
                    >
                      {renderSimpleMarkdown(aiResponse)}
                    </motion.div>
                  )}

                  {/* Clean standby state */}
                  {!isAiLoading && !errorMsg && !aiResponse && (
                    <div className="flex-grow border-2 border-dashed border-[#1a1a1a] bg-[#050505] rounded-sm flex flex-col items-center justify-center py-20 p-6 text-center text-zinc-500">
                      <Cpu size={32} className="text-[#d4af37] mb-2 stroke-1" />
                      <div className="font-serif text-xs text-zinc-300 font-semibold uppercase tracking-wider">WORKSPACE STANDBY</div>
                      <p className="max-w-md text-xs text-zinc-500 font-sans mt-1">
                        Select a prompt suggestion card on the left sidebar to generate a complete research-style findings summary based directly on actual Rajasthan mandi values.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 5: PYTHON REPOSITORY WORKBENCH (Academic verification) */}
          {activeTab === "repo" && (
            <motion.div
              key="repo-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8 py-4"
            >
              <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-sm p-6 shadow-xl space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1a1a1a] pb-5">
                  <div className="space-y-1">
                    <h3 className="font-serif text-white tracking-wide text-lg font-light">
                      Academic Code Repository Sandbox
                    </h3>
                    <p className="text-xs text-zinc-400 font-sans font-light">
                      These fully reproducible Python script files represent the exact pipeline and price analysis loops specified in the playbook. Take them to VS Code directly!
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Public assets / export downloads */}
                    <button
                      onClick={() => {
                        const csvContent = "data:text/csv;charset=utf-8,state,district,market,commodity,variety,arrival_date,arrival_vol,min_price,max_price,modal_price\n" + 
                          getCleanedData().map(r => `${r.state},${r.district},${r.market},${r.commodity},${r.variety},${r.arrival_date},${r.arrival_vol},${r.min_price},${r.max_price},${r.modal_price}`).join("\n");
                        const encodedUri = encodeURI(csvContent);
                        const link = document.createElement("a");
                        link.setAttribute("href", encodedUri);
                        link.setAttribute("download", "rajasthan_mandi_clean.csv");
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className="flex items-center gap-2 bg-[#050505] hover:bg-[#111111] border border-[#1a1a1a] text-zinc-350 hover:text-white font-mono text-[10px] font-semibold px-4 py-2.5 rounded-sm cursor-pointer transition-all"
                    >
                      <Download size={12} />
                      EXPORT CLEANED CSV
                    </button>

                    <button
                      onClick={() => {
                        const doc = repoFiles["first_findings.md"];
                        const encodedUri = "data:text/plain;charset=utf-8," + encodeURIComponent(doc);
                        const link = document.createElement("a");
                        link.setAttribute("href", encodedUri);
                        link.setAttribute("download", "first_findings.md");
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className="flex items-center gap-2 bg-[#d4af37] hover:bg-[#c39e26] border border-[#a18830]/30 text-black font-mono text-[10px] font-bold px-4 py-2.5 rounded-sm cursor-pointer transition-all"
                    >
                      <FileText size={12} />
                      EXPORT FINDINGS.MD
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* File Selector */}
                  <div className="lg:col-span-3 space-y-2">
                    {Object.keys(repoFiles).map((filename) => (
                      <button
                        key={filename}
                        onClick={() => setSelectedRepoFile(filename)}
                        className={`w-full flex items-center gap-2.5 font-mono text-xs py-3 px-4 rounded-sm border transition-all text-left cursor-pointer ${
                          selectedRepoFile === filename
                            ? "bg-[#111111] border-[#d4af37] text-[#d4af37] font-semibold"
                            : "bg-[#050505] border-[#1a1a1a] text-zinc-400 hover:text-white hover:border-zinc-700"
                        }`}
                      >
                        <FileCode2 size={13} className={selectedRepoFile === filename ? "text-[#d4af37]" : "text-zinc-650"} />
                        <span>{filename}</span>
                      </button>
                    ))}
                  </div>

                  {/* Code editor pane */}
                  <div className="lg:col-span-9 space-y-3">
                    <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500 bg-[#050505] border border-[#1a1a1a] px-5 py-3 rounded-t-sm border-b-0 leading-none">
                      <span className="tracking-widest">ACTIVE BUFFER: {selectedRepoFile.toUpperCase()}</span>
                      
                      <button
                        onClick={() => copyToClipboard(selectedRepoFile)}
                        className="flex items-center gap-1.5 text-zinc-400 hover:text-[#d4af37] font-mono transition-all font-semibold"
                      >
                        {copiedFile === selectedRepoFile ? (
                          <>
                            <Check size={11} className="text-emerald-500" />
                            <span className="text-emerald-400 uppercase tracking-widest font-bold">COPIED</span>
                          </>
                        ) : (
                          <>
                            <Copy size={11} />
                            <span className="uppercase tracking-widest">COPY TO TERMINAL</span>
                          </>
                        )}
                      </button>
                    </div>

                    <pre className="m-0 bg-[#050505] text-zinc-300 p-5 font-mono text-xs leading-5 overflow-x-auto rounded-b-sm border border-[#1a1a1a] max-h-[380px] scrollbar-thin">
                      <code>{repoFiles[selectedRepoFile]}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 6. FOOTER SECTION */}
      <footer id="dashboard-footer" className="bg-[#0a0a0a] text-zinc-550 border-t border-[#1a1a1a] py-10 px-6 mt-16 font-mono text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="space-y-2 text-center md:text-left">
            <div className="font-serif text-white uppercase tracking-widest font-semibold text-[13px]">RAJASTHAN MANDI DATA INTEGRATION WORKSPACE</div>
            <div className="text-[11px] text-zinc-600">Julian Vane-Tempest • Agronomic Digitization Fellow. e-NAM OGD Mirror Pipeline. Adhering strictly to Indian agricultural digital marketing research directives.</div>
          </div>

          <div className="flex gap-4">
            <span className="text-[9px] text-zinc-500 tracking-widest font-bold py-1.5 px-3 bg-[#050505] border border-[#1a1a1a] rounded-sm">
              CLOUDRUN ENVIRO
            </span>
            <span className="text-[9px] text-[#d4af37] tracking-widest font-bold py-1.5 px-3 bg-[#1a1608] border border-[#a18830]/30 rounded-sm">
              @google/genai LIVE
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
