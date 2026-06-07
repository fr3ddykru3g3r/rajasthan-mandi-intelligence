import pandas as pd
from pathlib import Path

def load_clean_data(filepath="data/processed/rajasthan_mandi_clean.csv"):
    """Loads and formats the cleaned mandi dataset."""
    path = Path(filepath)
    if not path.exists():
        raise FileNotFoundError(f"Cleaned dataset not found at {path}. Run fetch_data.py and clean_data.py first.")
    
    df = pd.read_csv(path)
    df["arrival_date"] = pd.to_datetime(df["arrival_date"])
    return df

def get_commodity_summary(df, commodity):
    """Returns basic stats for a specific commodity."""
    comm_df = df[df["commodity"] == commodity.title()]
    if comm_df.empty:
        return {}
    
    return {
        "mandi_count": comm_df["market"].nunique(),
        "total_records": len(comm_df),
        "mean_modal_price": round(comm_df["modal_price"].mean(), 2),
        "min_modal_price": comm_df["modal_price"].min(),
        "max_modal_price": comm_df["modal_price"].max(),
        "total_arrivals": round(comm_df["arrivals_(tonnes)"].sum(), 2) if "arrivals_(tonnes)" in comm_df.columns else 0
    }
