import os
import requests
import pandas as pd
import time
from pathlib import Path

RAW_DIR = Path("data/raw")
RAW_DIR.mkdir(parents=True, exist_ok=True)

def fetch_data():
    print("Initiating programmatic pull of real multi-day Rajasthan Mandi data...")
    # Active resource ID for Daily wholesale commodity prices (Agmarknet portal feed)
    resource_id = "9ef84268-d588-465a-a308-a864a43d0070"
    
    # User's API key
    api_key = "579b464db66ec23bdd000001258c42683fc44b174f4d5ddbccb587d8"
    
    url = f"https://api.data.gov.in/resource/{resource_id}"
    
    # Check total records first to setup pagination loop
    try:
        init_res = requests.get(url, params={
            "api-key": api_key,
            "format": "json",
            "limit": 1,
            "filters[state]": "Rajasthan"
        }, timeout=30).json()
        total_records = int(init_res.get("total", 0))
        print(f"Total available Rajasthan records on live portal: {total_records}")
    except Exception as e:
        print(f"Failed to query total count: {e}. Falling back to default pagination limits.")
        total_records = 2224
        
    records = []
    batch_size = 500  # User's private key supports a larger batch size (up to 500 or 1000)
    
    offset = 0
    while offset < total_records:
        if offset % 100 == 0:
            print(f"Fetched {offset}/{total_records} records...")
            
        try:
            r = requests.get(url, params={
                "api-key": api_key,
                "format": "json",
                "limit": batch_size,
                "offset": offset,
                "filters[state]": "Rajasthan"
            }, timeout=20)
            
            # Handle rate-limit block gracefully by sleeping longer
            if r.status_code == 429:
                print("Rate limited (429). Sleeping for 15 seconds before retry...")
                time.sleep(15)
                continue
                
            r.raise_for_status()
            data = r.json()
            batch = data.get("records", [])
            
            if not batch:
                print("No more records returned by API.")
                break
                
            records.extend(batch)
            offset += batch_size
            time.sleep(1.8)  # Generous rate-limiting delay to avoid 429
        except Exception as e:
            print(f"Error at offset {offset}: {e}. Retrying after brief pause...")
            time.sleep(3)
            
    if records:
        df = pd.DataFrame(records)
        output_path = RAW_DIR / "mandi_raw.csv"
        df.to_csv(output_path, index=False)
        print(f"Successfully downloaded {len(df)} records. Saved to {output_path}")
    else:
        print("Error: No records could be pulled from the API.")

if __name__ == "__main__":
    fetch_data()
