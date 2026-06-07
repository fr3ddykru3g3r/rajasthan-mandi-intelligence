import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path
import json
from utils import load_clean_data

FIGURES_DIR = Path("figures")
FIGURES_DIR.mkdir(parents=True, exist_ok=True)
sns.set_theme(style="whitegrid")

def analyze():
    df = load_clean_data()
    print(f"Loaded {len(df)} rows for analysis.")
    
    # 1. Observation Count by Commodity
    plt.figure(figsize=(10, 6))
    sns.countplot(x="commodity", data=df, hue="commodity", legend=False, palette="viridis")
    plt.title("Observation Count by Commodity in Rajasthan Mandis")
    plt.xlabel("Commodity")
    plt.ylabel("Observations")
    plt.tight_layout()
    plt.savefig(FIGURES_DIR / "01_observation_count.png", dpi=150)
    plt.close()
    print("Saved Chart 1: Observation Count")

    # 2. Monthly Average Modal Price
    plt.figure(figsize=(12, 6))
    df["month_year"] = df["arrival_date"].dt.to_period("M")
    monthly_prices = df.groupby(["month_year", "commodity"])["modal_price"].mean().reset_index()
    monthly_prices["month_year"] = monthly_prices["month_year"].astype(str)
    
    sns.lineplot(data=monthly_prices, x="month_year", y="modal_price", hue="commodity", marker="o", linewidth=2.5)
    plt.title("Monthly Average Modal Price (INR/Quintal) - 2024 to 2026")
    plt.xlabel("Month-Year")
    plt.ylabel("Modal Price (INR/Quintal)")
    plt.xticks(rotation=45)
    plt.tight_layout()
    plt.savefig(FIGURES_DIR / "02_monthly_average_price.png", dpi=150)
    plt.close()
    print("Saved Chart 2: Monthly Price Trend")

    # 3. Top 10 Rajasthan Mandis by Average Price for Mustard
    plt.figure(figsize=(12, 6))
    mustard_df = df[df["commodity"] == "Mustard"]
    top_mandis = mustard_df.groupby("market")["modal_price"].mean().sort_values(ascending=False).head(10).reset_index()
    sns.barplot(data=top_mandis, x="modal_price", y="market", hue="market", legend=False, palette="crest")
    plt.title("Top 10 Rajasthan Mandis by Average Mustard Price (INR/Quintal)")
    plt.xlabel("Average Modal Price (INR/Quintal)")
    plt.ylabel("Mandi Market")
    plt.tight_layout()
    plt.savefig(FIGURES_DIR / "03_top_mandis_price.png", dpi=150)
    plt.close()
    print("Saved Chart 3: Top Mandis for Mustard")

    # 4. Price Dispersion over time for Wheat
    plt.figure(figsize=(12, 6))
    wheat_df = df[df["commodity"] == "Wheat"].copy()
    wheat_df["month"] = wheat_df["arrival_date"].dt.strftime("%B")
    month_order = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
    
    # Filter to months present in dataset
    present_months = [m for m in month_order if m in wheat_df["month"].unique()]
    
    sns.boxplot(data=wheat_df, x="month", y="modal_price", order=present_months, hue="month", legend=False, palette="coolwarm")
    plt.title("Wheat Price Dispersion by Month in Rajasthan")
    plt.xlabel("Month")
    plt.ylabel("Modal Price (INR/Quintal)")
    plt.xticks(rotation=30)
    plt.tight_layout()
    plt.savefig(FIGURES_DIR / "04_price_dispersion.png", dpi=150)
    plt.close()
    print("Saved Chart 4: Price Dispersion")

    # 5. Density Heatmap: Mandi vs Commodity Observation Count
    plt.figure(figsize=(10, 8))
    pivot_df = df.pivot_table(index="market", columns="commodity", values="modal_price", aggfunc="count", fill_value=0)
    sns.heatmap(pivot_df, annot=True, fmt="d", cmap="YlGnBu", cbar=True)
    plt.title("Observation Density Heatmap: Mandis vs Commodities")
    plt.xlabel("Commodity")
    plt.ylabel("Mandi")
    plt.tight_layout()
    plt.savefig(FIGURES_DIR / "05_mandi_density_heatmap.png", dpi=150)
    plt.close()
    print("Saved Chart 5: Observation Heatmap")

    # 6. Jaipur-focus and Seasonality calculations to export to JSON for React dashboard
    generate_dashboard_json(df)

def generate_dashboard_json(df):
    """Exports metrics and aggregated statistics to JSON for the static web dashboard."""
    # Monthly averages by commodity
    df["month_str"] = df["arrival_date"].dt.strftime("%Y-%m")
    df["month_label"] = df["arrival_date"].dt.strftime("%b %y")
    
    monthly_prices = df.groupby(["month_str", "month_label", "commodity"])["modal_price"].mean().reset_index()
    monthly_prices = monthly_prices.sort_values("month_str")
    
    # Mandi list
    mandis = df["market"].unique().tolist()
    
    # Jaipur focus vs State average
    jaipur_df = df[df["district"] == "Jaipur"]
    state_avg = df.groupby(["month_str", "commodity"])["modal_price"].mean().reset_index()
    jaipur_avg = jaipur_df.groupby(["month_str", "commodity"])["modal_price"].mean().reset_index()
    
    # Align both
    jaipur_vs_state = []
    for _, row in jaipur_avg.iterrows():
        state_val = state_avg[(state_avg["month_str"] == row["month_str"]) & (state_avg["commodity"] == row["commodity"])]["modal_price"].values[0]
        jaipur_vs_state.append({
            "month": row["month_str"],
            "commodity": row["commodity"],
            "jaipur_avg": round(row["modal_price"], 2),
            "state_avg": round(state_val, 2),
            "difference": round(row["modal_price"] - state_val, 2)
        })
        
    # Dispersion metrics (coefficient of variation)
    dispersion = []
    for comm in df["commodity"].unique():
        comm_df = df[df["commodity"] == comm]
        std_price = comm_df["modal_price"].std()
        std_price = 0.0 if pd.isna(std_price) else std_price
        mean_price = comm_df["modal_price"].mean()
        mean_price = 0.0 if pd.isna(mean_price) else mean_price
        cv = (std_price / mean_price) * 100 if mean_price > 0 else 0
        cv = 0.0 if pd.isna(cv) else cv
        dispersion.append({
            "commodity": comm,
            "mean_price": round(mean_price, 2),
            "std_dev": round(std_price, 2),
            "cv": round(cv, 2),
            "min_price": int(comm_df["modal_price"].min()),
            "max_price": int(comm_df["modal_price"].max()),
        })
        
    # Overall summary stats
    summary_stats = {
        "total_records": len(df),
        "total_mandis": len(mandis),
        "commodities": df["commodity"].unique().tolist(),
        "districts": df["district"].unique().tolist(),
        "date_min": df["arrival_date"].min().strftime("%Y-%m-%d"),
        "date_max": df["arrival_date"].max().strftime("%Y-%m-%d"),
    }
    
    # Format monthly timeline for graph
    timeline = {}
    for comm in df["commodity"].unique():
        comm_data = monthly_prices[monthly_prices["commodity"] == comm]
        timeline[comm] = {
            "labels": comm_data["month_label"].tolist(),
            "prices": [round(p, 2) for p in comm_data["modal_price"].tolist()]
        }
        
    # Top Mandis by volume/arrivals
    mandi_arrivals = df.groupby(["market", "commodity"])["arrivals_(tonnes)"].sum().reset_index()
    top_mandi_list = []
    for _, row in mandi_arrivals.iterrows():
        top_mandi_list.append({
            "mandi": row["market"],
            "commodity": row["commodity"],
            "total_arrivals": round(row["arrivals_(tonnes)"], 1)
        })

    dashboard_data = {
        "summary": summary_stats,
        "timeline": timeline,
        "jaipur_vs_state": jaipur_vs_state,
        "dispersion": dispersion,
        "top_mandis": top_mandi_list
    }
    
    output_json = Path("data/processed/dashboard_data.json")
    with open(output_json, "w") as f:
        json.dump(dashboard_data, f, indent=2)
        
    print(f"Saved dashboard dataset to {output_json}")

if __name__ == "__main__":
    analyze()
