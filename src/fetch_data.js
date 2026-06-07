const fs = require('fs');
const path = require('path');

const RAW_DIR = path.join(__dirname, '..', 'data', 'raw');
fs.mkdirSync(RAW_DIR, { recursive: true });

async function fetchData() {
    console.log("Initiating programmatic pull of real multi-day Rajasthan Mandi data using Node.js fetch...");
    const resourceId = "9ef84268-d588-465a-a308-a864a43d0070";
    const apiKey = "579b464db66ec23bdd000001258c42683fc44b174f4d5ddbccb587d8";
    const baseUrl = `https://api.data.gov.in/resource/${resourceId}`;

    // Get total count first
    let totalRecords = 9588;
    try {
        const initRes = await fetch(`${baseUrl}?api-key=${apiKey}&format=json&limit=1`);
        const initData = await initRes.json();
        totalRecords = parseInt(initData.total || 9588);
        console.log(`Total available records on live portal: ${totalRecords}`);
    } catch (err) {
        console.error("Failed to query total count:", err);
    }

    const records = [];
    const batchSize = 1000; // Download in large batches of 1000
    let offset = 0;

    while (offset < totalRecords) {
        console.log(`Fetching offset ${offset}/${totalRecords}...`);
        try {
            const url = `${baseUrl}?api-key=${apiKey}&format=json&limit=${batchSize}&offset=${offset}`;
            const res = await fetch(url);
            
            if (res.status === 429) {
                console.log("Rate limited (429). Sleeping for 15 seconds before retry...");
                await new Promise(resolve => setTimeout(resolve, 15000));
                continue;
            }

            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }

            const data = await res.json();
            const batch = data.records || [];
            
            if (batch.length === 0) {
                console.log("No more records returned by API.");
                break;
            }

            records.push(...batch);
            offset += batchSize;
            
            // Brief pause to be polite
            await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (err) {
            console.error(`Error at offset ${offset}:`, err, "Retrying after 3 seconds...");
            await new Promise(resolve => setTimeout(resolve, 3000));
        }
    }

    if (records.length > 0) {
        console.log(`Downloaded ${records.length} records in total.`);
        
        // Define columns
        const headers = ['state', 'district', 'market', 'commodity', 'variety', 'grade', 'arrival_date', 'min_price', 'max_price', 'modal_price'];
        
        // Convert to CSV
        const csvLines = [headers.join(',')];
        for (const r of records) {
            const row = headers.map(header => {
                const val = r[header] !== undefined && r[header] !== null ? String(r[header]) : '';
                // Escape quotes and commas if necessary
                if (val.includes(',') || val.includes('"') || val.includes('\n')) {
                    return `"${val.replace(/"/g, '""')}"`;
                }
                return val;
            });
            csvLines.push(row.join(','));
        }

        const outputPath = path.join(RAW_DIR, 'mandi_raw.csv');
        fs.writeFileSync(outputPath, csvLines.join('\n'), 'utf8');
        console.log(`Successfully wrote raw CSV data. Saved to ${outputPath}`);
    } else {
        console.error("Error: No records could be pulled from the API.");
    }
}

fetchData();
