import { MarketResearchResult, ProjectInput, COUNTRIES } from "../types";

// Helper function to calculate estimated costs based on location
export function calculateEstimatedCost(budget: string, location: string): { estimatedCost: number; currency: string; usdEquivalent: number } {
  const country = COUNTRIES.find(c => c.code === location);
  if (!country) return { estimatedCost: 0, currency: 'USD', usdEquivalent: 0 };

  // Extract numeric value from budget string (remove $ and other characters)
  const budgetValue = parseFloat(budget.replace(/[^\d.]/g, '')) || 0;

  // Calculate estimated cost using cost multiplier
  const estimatedCost = budgetValue * country.costMultiplier;
  const usdEquivalent = estimatedCost; // Since multipliers are relative to USD

  return {
    estimatedCost: Math.round(estimatedCost * 100) / 100,
    currency: country.currency,
    usdEquivalent: Math.round(usdEquivalent * 100) / 100
  };
}

const API_KEY = import.meta.env.VITE_OPENAPI_KEY || '';
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "meta-llama/llama-3.2-3b-instruct:free";

async function callOpenRouter(messages: any[]): Promise<string> {
  console.log('API Key present:', !!API_KEY);
  console.log('API Key length:', API_KEY.length);
  
  if (!API_KEY) {
    throw new Error('API key not configured. Please set VITE_OPENAPI_KEY in .env.local');
  }

  try {
    console.log('Making API request to:', OPENROUTER_URL);
    const requestBody = {
      model: MODEL,
      messages: messages,
      max_tokens: 1000,
      temperature: 0.7
    };
    
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "HTTP-Referer": window.location.origin,
        "X-Title": "Feasibly.AI",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Full API Error Response:", {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        body: errorText
      });
      
      if (response.status === 401) {
        throw new Error('Invalid API key. Please check your OpenRouter API key.');
      } else if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please try again in a few minutes.');
      } else if (response.status === 402) {
        throw new Error('Insufficient credits. Please check your OpenRouter account balance.');
      } else {
        throw new Error(`API Error ${response.status}: ${errorText}`);
      }
    }

    const data = await response.json();
    console.log('API Response:', data);
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error('Invalid response structure:', data);
      throw new Error('Invalid response format from API');
    }
    
    return data.choices[0].message.content || "No response generated.";
  } catch (error) {
    console.error('Detailed API call error:', error);
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.');
    }
    throw error;
  }
}

// 1. FAST AI: Initial Quick Scan
export const runQuickScan = async (input: ProjectInput): Promise<string> => {
  try {
    const country = COUNTRIES.find(c => c.code === input.location);
    const costInfo = calculateEstimatedCost(input.budget, input.location);

    const prompt = `Analyze this business idea and provide a realistic 2-sentence feasibility assessment:

Project: "${input.name}"
Description: "${input.description}"
Industry: ${input.industry}
Budget: ${input.budget}
Timeline: ${input.timeline} months
Location: ${country?.name || input.location}
Estimated Cost: ${costInfo.currency} ${costInfo.estimatedCost}

Consider market demand, competition, technical complexity, and budget adequacy. Be honest about challenges and opportunities.`;

    const responseText = await callOpenRouter([
      { role: "system", content: "You are a senior business analyst specializing in project feasibility studies. Provide realistic, data-driven analysis based on current market conditions." },
      { role: "user", content: prompt }
    ]);

    return responseText || "Could not generate quick scan.";
  } catch (error) {
    console.error("Quick scan error:", error);
    throw error;
  }
};

// 2. MARKET RESEARCH
export const runMarketResearch = async (input: ProjectInput): Promise<MarketResearchResult> => {
  try {
    const country = COUNTRIES.find(c => c.code === input.location);

    const prompt = `Conduct market research for this project in ${country?.name || input.location}:

Project: "${input.name}"
Industry: ${input.industry}
Description: "${input.description}"
Budget: ${input.budget}

Analyze:
1. Market size and growth trends in ${input.industry}
2. Key competitors and market gaps
3. Target customer segments and demand
4. Regulatory environment and barriers
5. Economic factors affecting this industry in ${country?.name || input.location}

Provide 3 key bullet points with specific insights, market data, and actionable findings.`;

    const responseText = await callOpenRouter([
      { role: "system", content: "You are a market research expert with deep knowledge of global markets, industry trends, and competitive landscapes. Provide specific, actionable insights." },
      { role: "user", content: prompt }
    ]);

    return {
      summary: responseText || "No market data generated.",
      sources: [],
    };
  } catch (error) {
    console.error("Market research error:", error);
    throw error;
  }
};

// 3. DEEP ANALYSIS report
export const runDeepAnalysis = async (input: ProjectInput, marketContext: string): Promise<string> => {
  try {
    const country = COUNTRIES.find(c => c.code === input.location);
    const costInfo = calculateEstimatedCost(input.budget, input.location);

    const prompt = `Create a comprehensive feasibility analysis report for this project:

PROJECT DETAILS:
Name: "${input.name}"
Industry: ${input.industry}
Description: "${input.description}"
Budget: ${input.budget} (${costInfo.currency} ${costInfo.estimatedCost}, USD equivalent: $${costInfo.usdEquivalent})
Timeline: ${input.timeline} months
Location: ${country?.name || input.location}

MARKET CONTEXT:
${marketContext}

Provide a detailed analysis with these sections:

**Executive Summary**
- Overall feasibility score (0-100) with justification
- Key success factors and major risks

**Market Feasibility**
- Target market size and accessibility
- Competitive landscape analysis
- Customer acquisition strategy

**Technical/Operational Feasibility**
- Technology requirements and complexity
- Resource needs (team, infrastructure)
- Implementation timeline assessment

**Financial Viability & Budget Analysis**
- Budget breakdown and cost analysis
- Revenue projections and ROI estimates
- Funding requirements and cash flow

**Risk Assessment (SWOT Analysis)**
- Strengths: Internal advantages
- Weaknesses: Internal limitations
- Opportunities: External positive factors
- Threats: External challenges

**Recommendations**
- Specific action steps
- Technology stack suggestions
- Risk mitigation strategies
- Success metrics to track

**Final Recommendation & Score**
- Go/No-go recommendation with reasoning
- Conditions for success
- Alternative approaches if needed`;

    const responseText = await callOpenRouter([
      { role: "system", content: "You are a comprehensive business consultant. Analyze all aspects of project feasibility including market, technical, financial, and operational factors. Provide structured, professional reports with specific recommendations and risk assessments." },
      { role: "user", content: prompt }
    ]);

    return responseText || "Could not generate deep analysis.";
  } catch (error) {
    console.error("Deep analysis error:", error);
    throw error;
  }
};