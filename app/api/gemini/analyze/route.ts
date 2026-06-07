import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Re-insulating variables and setting up according to the Gemini SDK guidelines
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

export async function POST(req: NextRequest) {
  try {
    const { prompt, contextData } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "No prompt provided" }, { status: 400 });
    }

    const systemInstruction = `
You are a distinguished Senior Agricultural Economist and Agronometrics Researcher specializing in South Asian agricultural markets, commodity price dispersion, and market integration networks (particularly the e-NAM platform in Rajasthan, India).

Your writing style is highly academic, authoritative, objective, and policy-informed. Avoid emotional or marketing buzzwords. Use precise economic terms like "price dispersion", "market integration", "arbitrage spreads", "seasonality peak-to-trough indices", "marginal supply elasticity", and "the e-NAM pricing discovery mechanism".

Study this context on current Rajasthan Mandi observations (representing districts of Jaipur, Jodhpur, Sri Ganganagar, Kota, and Alwar for commodities Mustard, Wheat, Onion, Bajra, and Tomato):
${JSON.stringify(contextData)}

Structure your report into these professional, econometric sections:
1. EXECUTIVE SUMMARY & RESEARCH HYPOTHESIS
2. DATA-GROUNDED ECONOMIC INTERPRETATION (refer directly to the figures, districts, and prices from the dataset)
3. MARKET DISPERSION & CO-MOVEMENT ASSESSMENT (examine why differences exist between Jaipur and distant mandis like Jodhpur or Ganganagar)
4. POLICY RECOMMENDATIONS & STORAGE STRATEGY (prescribings for storage, cold warehouses, and regional transport infrastructure)

Render formatting using clean, readable markdown headers, bullet points, and tables. Highlight specific pricing discrepancies in bold (e.g., Jaipur trading at a premium over Kota).
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.8,
      },
    });

    const outputText = response.text || "Unable to extract analysis results from the model.";

    return NextResponse.json({ text: outputText });
  } catch (err: any) {
    console.error("Gemini API Error in route:", err);
    return NextResponse.json(
      { error: "The econometrics core encountered a calculation failure: " + (err.message || String(err)) },
      { status: 500 }
    );
  }
}
