import { MarketResearchResult, ProjectInput, COUNTRIES, EXPERIENCE_LEVELS, COMPLEXITY_LEVELS } from "../types";

interface AIMessage {
  content: string;
  reasoning_details?: any;
}

// Helper function to calculate estimated costs based on location, experience, and complexity
export function calculateEstimatedCost(budget: string, location: string, experienceLevel?: string, complexity?: string): { estimatedCost: number; currency: string; usdEquivalent: number; adjustedTimeline: number } {
  const country = COUNTRIES.find(c => c.code === location);
  if (!country) return { estimatedCost: 0, currency: 'USD', usdEquivalent: 0, adjustedTimeline: 0 };

  // Extract numeric value from budget string (remove $ and other characters)
  const budgetValue = parseFloat(budget.replace(/[^\d.]/g, '')) || 0;

  // Get multipliers
  const expLevel = EXPERIENCE_LEVELS.find(e => e.value === experienceLevel);
  const complexityLevel = COMPLEXITY_LEVELS.find(c => c.value === complexity);
  
  const experienceMultiplier = expLevel?.multiplier || 1.0;
  const complexityMultiplier = complexityLevel?.multiplier || 1.0;

  // Calculate estimated cost using all multipliers
  const baseCost = budgetValue * country.costMultiplier;
  const estimatedCost = baseCost * experienceMultiplier * complexityMultiplier;
  const usdEquivalent = estimatedCost;

  // Calculate adjusted timeline (in months)
  const baseTimeline = 6; // Base 6 months
  const adjustedTimeline = Math.round(baseTimeline * experienceMultiplier * complexityMultiplier);

  return {
    estimatedCost: Math.round(estimatedCost * 100) / 100,
    currency: country.currency,
    usdEquivalent: Math.round(usdEquivalent * 100) / 100,
    adjustedTimeline
  };
}

// Helper function to suggest timeline based on project parameters
export function suggestTimeline(input: ProjectInput): number {
  const expLevel = EXPERIENCE_LEVELS.find(e => e.value === input.experienceLevel);
  const complexityLevel = COMPLEXITY_LEVELS.find(c => c.value === input.complexity);
  
  const experienceMultiplier = expLevel?.multiplier || 1.0;
  const complexityMultiplier = complexityLevel?.multiplier || 1.0;
  
  // Base timeline varies by project type
  let baseMonths = 6;
  if (input.projectType.includes('Mobile')) baseMonths = 4;
  if (input.projectType.includes('Enterprise')) baseMonths = 12;
  if (input.projectType.includes('AI/ML')) baseMonths = 8;
  if (input.projectType.includes('Blockchain')) baseMonths = 10;
  
  // Team size factor
  const teamSize = parseInt(input.teamSize) || 3;
  const teamFactor = teamSize > 5 ? 0.8 : teamSize < 3 ? 1.2 : 1.0;
  
  const suggestedMonths = Math.round(baseMonths * experienceMultiplier * complexityMultiplier * teamFactor);
  return Math.max(2, Math.min(24, suggestedMonths)); // Between 2-24 months
}

const API_KEY = import.meta.env.VITE_OPENAPI_KEY || '';
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "nvidia/nemotron-3-nano-30b-a3b:free";

// Test API key validity
export async function testApiKey(): Promise<{ valid: boolean; error?: string }> {
  if (!API_KEY) {
    return { valid: false, error: 'No API key configured' };
  }

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "HTTP-Referer": window.location.origin,
        "X-Title": "Feasibly.AI",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "user", content: "Hello" }],
        max_tokens: 10
      })
    });

    if (response.status === 401) {
      return { valid: false, error: 'Invalid API key' };
    } else if (response.status === 402) {
      return { valid: false, error: 'Insufficient credits' };
    } else if (response.ok) {
      return { valid: true };
    } else {
      const errorText = await response.text();
      return { valid: false, error: `API Error ${response.status}: ${errorText}` };
    }
  } catch (error) {
    return { valid: false, error: `Network error: ${error}` };
  }
}

async function callOpenRouter(messages: any[], maxTokens: number = 1000): Promise<AIMessage> {
  console.log('API Key present:', !!API_KEY);
  console.log('API Key length:', API_KEY.length);
  
  if (!API_KEY) {
    throw new Error('API key not configured. Please set VITE_OPENAPI_KEY in .env.local');
  }

  const maxRetries = 3;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`Making API request to: ${OPENROUTER_URL} (attempt ${attempt})`);
      const requestBody = {
        model: MODEL,
        messages: messages,
        max_tokens: maxTokens,
        temperature: 0.7,
        extra_body: { reasoning: { enabled: true } }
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

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Full API Error Response:", {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          body: errorText
        });
        
        if (response.status === 401) {
          throw new Error('Invalid API key. Please check your OpenRouter API key. Visit https://openrouter.ai/ to get a new key.');
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please try again in a few minutes.');
        } else if (response.status === 402) {
          throw new Error('Insufficient credits. Please check your OpenRouter account balance.');
        } else if (response.status >= 500) {
          // Server error, retry
          lastError = new Error(`Server error ${response.status}: ${errorText}`);
          if (attempt < maxRetries) {
            const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
            console.log(`Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }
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
      
      return data.choices[0].message;
    } catch (error) {
      console.error(`Detailed API call error (attempt ${attempt}):`, error);
      lastError = error as Error;
      if (error instanceof TypeError && error.message.includes('fetch')) {
        // Network error, retry
        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 1000;
          console.log(`Network error, retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
      } else if (!(error instanceof Error) || !error.message.includes('Invalid API key') && !error.message.includes('Rate limit') && !error.message.includes('Insufficient credits')) {
        // For other errors, retry
        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 1000;
          console.log(`Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
      }
      // If not retried, throw
      throw error;
    }
  }
  
  throw lastError || new Error('Failed after retries');
}

// 1. FAST AI: Initial Quick Scan
export const runQuickScan = async (input: ProjectInput): Promise<string> => {
  try {
    const country = COUNTRIES.find(c => c.code === input.location);
    const costInfo = calculateEstimatedCost(input.budget, input.location, input.experienceLevel, input.complexity);
    const suggestedMonths = suggestTimeline(input);

    const prompt = `Analyze this business idea and provide a realistic 2-sentence feasibility assessment:

Project: "${input.name}"
Type: ${input.projectType}
Description: "${input.description}"
Industry: ${input.industry}
Team Size: ${input.teamSize}
Experience Level: ${input.experienceLevel}
Complexity: ${input.complexity}
Budget: ${input.budget}
Proposed Timeline: ${input.timeline} months
Suggested Timeline: ${suggestedMonths} months
Location: ${country?.name || input.location}
Estimated Cost: ${costInfo.currency} ${costInfo.estimatedCost}
API Integration: ${input.hasApiIntegration ? 'Yes' : 'No'}
Target Audience: ${input.targetAudience}

Consider market demand, competition, technical complexity, team experience, and budget adequacy. Be honest about challenges and opportunities.`;

    const response = await callOpenRouter([
      { role: "system", content: "You are a senior business analyst specializing in project feasibility studies. Provide realistic, data-driven analysis based on current market conditions." },
      { role: "user", content: prompt }
    ], 500);

    return response.content || "Could not generate quick scan.";
  } catch (error) {
    console.error("Quick scan error:", error);
    throw error;
  }
};

// 2. MARKET RESEARCH
export const runMarketResearch = async (input: ProjectInput): Promise<MarketResearchResult> => {
  try {
    const country = COUNTRIES.find(c => c.code === input.location);

    const prompt = `Conduct market research for this ${input.projectType} project in ${country?.name || input.location}:

Project: "${input.name}"
Type: ${input.projectType}
Industry: ${input.industry}
Description: "${input.description}"
Target Audience: ${input.targetAudience}
Budget: ${input.budget}
API Integration: ${input.hasApiIntegration ? 'Required' : 'Not required'}

Analyze:
1. Market size and growth trends for ${input.projectType} in ${input.industry}
2. Key competitors and market gaps for ${input.targetAudience}
3. Target customer segments and demand patterns
4. Regulatory environment and barriers in ${country?.name || input.location}
5. Technology trends and API integration opportunities
6. Economic factors affecting this industry

Provide 4 key bullet points with specific insights, market data, and actionable findings.`;

    const response = await callOpenRouter([
      { role: "system", content: "You are a market research expert with deep knowledge of global markets, industry trends, and competitive landscapes. Provide specific, actionable insights with focus on digital transformation and API economy." },
      { role: "user", content: prompt }
    ], 800);

    return {
      summary: response.content || "No market data generated.",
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
    const costInfo = calculateEstimatedCost(input.budget, input.location, input.experienceLevel, input.complexity);
    const suggestedMonths = suggestTimeline(input);
    const timelineDiff = parseInt(input.timeline) - suggestedMonths;

    const prompt = `Create a comprehensive feasibility analysis report for "${input.name}":

**PROJECT OVERVIEW:**
Project Name: ${input.name}
Project Type: ${input.projectType}
Industry: ${input.industry}
Description: ${input.description}
Target Audience: ${input.targetAudience}

**TEAM & TECHNICAL DETAILS:**
Team Size: ${input.teamSize}
Experience Level: ${input.experienceLevel}
Complexity: ${input.complexity}
API Integration: ${input.hasApiIntegration ? 'Required' : 'Not required'}

**FINANCIAL & TIMELINE:**
Proposed Budget: ${input.budget}
Estimated Cost: ${costInfo.currency} ${costInfo.estimatedCost}
Proposed Timeline: ${input.timeline} months
Recommended Timeline: ${suggestedMonths} months
${timelineDiff > 0 ? `(${timelineDiff} months buffer)` : timelineDiff < 0 ? `(${Math.abs(timelineDiff)} months short)` : '(Timeline matches recommendation)'}
Location: ${country?.name || input.location}

**MARKET CONTEXT:**
${marketContext}

Create a detailed feasibility report with these sections:

**1. EXECUTIVE SUMMARY**
- Overall feasibility score (0-100)
- Key success factors
- Major risks
- Go/No-go recommendation

**2. MARKET FEASIBILITY**
- Market opportunity size
- Competitive landscape
- Target audience validation
- Revenue potential

**3. TECHNICAL FEASIBILITY**
- Technology stack recommendations
- Development complexity assessment
- API integration considerations
- Team capability analysis

**4. FINANCIAL PROJECTIONS**
- Development cost breakdown
- Timeline vs budget analysis
- ROI projections
- Funding requirements

**5. RISK ASSESSMENT**
- Technical risks
- Market risks
- Financial risks
- Mitigation strategies

**6. RECOMMENDED TIMELINE**
- Phase-wise development plan
- Milestone recommendations
- Resource allocation

Provide specific, actionable insights with realistic projections.`;

    const response = await callOpenRouter([
      { role: "system", content: "You are a senior project consultant with expertise in technology feasibility, market analysis, and project management. Create detailed, professional feasibility reports with specific recommendations and realistic projections." },
      { role: "user", content: prompt }
    ], 2000);

    return response.content || "Could not generate deep analysis.";
  } catch (error) {
    console.error("Deep analysis error:", error);
    throw error;
  }
};