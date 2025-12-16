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

async function generateMockResponse(prompt: string, input?: ProjectInput): Promise<string> {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  if (!input) return "Analysis completed.";
  
  const budgetNum = parseFloat(input.budget.replace(/[^\d.]/g, '')) || 0;
  const timelineNum = parseInt(input.timeline) || 6;
  
  if (prompt.includes('initial impression')) {
    return generateQuickScan(input, budgetNum, timelineNum);
  }
  
  if (prompt.includes('market research')) {
    return generateMarketAnalysis(input, budgetNum);
  }
  
  return generateDeepAnalysis(input, budgetNum, timelineNum);
}

function generateQuickScan(input: ProjectInput, budget: number, timeline: number): string {
  const feasibilityScore = calculateFeasibilityScore(input, budget, timeline);
  const country = COUNTRIES.find(c => c.code === input.location);
  
  if (feasibilityScore >= 75) {
    return `${input.name} shows excellent potential in the ${input.industry} sector. The ${input.budget} budget and ${timeline}-month timeline provide a solid foundation for success in ${country?.name || input.location}.`;
  } else if (feasibilityScore >= 50) {
    return `${input.name} has moderate feasibility with some challenges to address. The ${input.budget} budget may require careful planning, but the ${timeline}-month timeline is reasonable for ${input.industry} projects.`;
  } else {
    return `${input.name} faces significant challenges with the current parameters. Consider increasing the ${input.budget} budget or extending the ${timeline}-month timeline for better success prospects.`;
  }
}

function generateMarketAnalysis(input: ProjectInput, budget: number): string {
  const industry = input.industry.toLowerCase();
  const country = COUNTRIES.find(c => c.code === input.location);
  
  const analyses = {
    software: `• ${country?.name || input.location}'s software market is growing at 15-20% annually with strong demand for ${input.description} solutions\n• Key competitors include established players, but niche solutions like ${input.name} can capture 2-5% market share\n• Budget of ${input.budget} aligns with typical development costs, offering good ROI potential`,
    
    healthcare: `• Healthcare technology adoption is accelerating in ${country?.name || input.location} with government digitization initiatives\n• ${input.name} addresses critical needs in ${input.description}, with market size growing 25% yearly\n• Regulatory compliance and ${input.budget} budget require careful planning for market entry`,
    
    education: `• EdTech market in ${country?.name || input.location} is experiencing unprecedented growth post-pandemic\n• ${input.description} solutions have high demand from institutions and individual learners\n• ${input.budget} budget is competitive for education sector, with potential for government partnerships`,
    
    finance: `• FinTech innovation is booming in ${country?.name || input.location} with supportive regulatory environment\n• ${input.name} targeting ${input.description} has significant market opportunity\n• ${input.budget} budget requires focus on MVP development and regulatory compliance costs`,
    
    ecommerce: `• E-commerce growth in ${country?.name || input.location} creates opportunities for ${input.description} solutions\n• Competition is intense but specialized tools like ${input.name} can find profitable niches\n• ${input.budget} budget should focus on core features and user acquisition strategies`
  };
  
  return analyses[industry] || `• ${input.industry} sector in ${country?.name || input.location} shows steady growth with opportunities for innovative solutions\n• ${input.name} addressing ${input.description} has potential in underserved market segments\n• ${input.budget} budget requires strategic focus on core value proposition and market validation`;
}

function generateDeepAnalysis(input: ProjectInput, budget: number, timeline: number): string {
  const country = COUNTRIES.find(c => c.code === input.location);
  const costInfo = calculateEstimatedCost(input.budget, input.location);
  const feasibilityScore = calculateFeasibilityScore(input, budget, timeline);
  const recommendations = generateEfficiencyRecommendations(input, budget);
  
  return `**Executive Summary**\n${input.name} demonstrates ${feasibilityScore >= 75 ? 'strong' : feasibilityScore >= 50 ? 'moderate' : 'limited'} feasibility for ${input.description} in the ${input.industry} sector. The project shows ${feasibilityScore}/100 viability score with ${feasibilityScore >= 70 ? 'high' : feasibilityScore >= 50 ? 'moderate' : 'low'} success probability.\n\n**Market Feasibility**\nThe ${input.industry} market in ${country?.name || input.location} presents ${feasibilityScore >= 60 ? 'favorable' : 'challenging'} conditions for ${input.name}. Target audience for ${input.description} shows ${budget > 100000 ? 'strong' : budget > 50000 ? 'moderate' : 'limited'} purchasing power alignment.\n\n**Technical/Operational Feasibility**\nWith ${timeline} months timeline and ${input.budget} budget, ${input.name} can be developed using ${getRecommendedTech(input.industry)}. ${timeline >= 8 ? 'Adequate time allows for thorough development and testing.' : 'Tight timeline requires agile methodology and MVP approach.'}\n\n**Financial Viability & Budget Analysis**\n- Total Budget: ${input.budget} (${costInfo.currency} ${costInfo.estimatedCost})\n- Development: ${Math.round(budget * 0.6).toLocaleString()} (60%)\n- Marketing: ${Math.round(budget * 0.25).toLocaleString()} (25%)\n- Operations: ${Math.round(budget * 0.15).toLocaleString()} (15%)\n- USD Equivalent: $${costInfo.usdEquivalent}\n\n**Risk Assessment (SWOT Analysis)**\nStrengths: ${getStrengths(input, budget, timeline)}\nWeaknesses: ${getWeaknesses(input, budget, timeline)}\nOpportunities: ${getOpportunities(input)}\nThreats: ${getThreats(input)}\n\n**Efficiency Recommendations**\n${recommendations}\n\n**Final Recommendation & Score: ${feasibilityScore}/100**\n${feasibilityScore >= 75 ? 'Highly recommended to proceed with full development.' : feasibilityScore >= 50 ? 'Recommended with risk mitigation strategies.' : 'Consider revising scope, budget, or timeline before proceeding.'}`;
}

function calculateFeasibilityScore(input: ProjectInput, budget: number, timeline: number): number {
  let score = 50; // Base score
  
  // Budget scoring
  if (budget >= 100000) score += 20;
  else if (budget >= 50000) score += 15;
  else if (budget >= 25000) score += 10;
  else score += 5;
  
  // Timeline scoring
  if (timeline >= 12) score += 15;
  else if (timeline >= 8) score += 12;
  else if (timeline >= 6) score += 8;
  else score += 3;
  
  // Industry scoring
  const highDemandIndustries = ['software', 'healthcare', 'education', 'finance'];
  if (highDemandIndustries.includes(input.industry.toLowerCase())) score += 10;
  
  // Description complexity
  if (input.description.length > 50) score += 5;
  
  return Math.min(95, Math.max(25, score));
}

function getRecommendedTech(industry: string): string {
  const tech = {
    software: 'React/Node.js stack with cloud deployment (AWS/Vercel)',
    healthcare: 'HIPAA-compliant frameworks with secure databases',
    education: 'Progressive Web App with offline capabilities',
    finance: 'Blockchain integration with robust security protocols',
    ecommerce: 'Microservices architecture with payment gateways'
  };
  return tech[industry.toLowerCase()] || 'Modern web technologies with scalable architecture';
}

function generateEfficiencyRecommendations(input: ProjectInput, budget: number): string {
  const recs = [];
  
  if (budget < 50000) {
    recs.push('• Use open-source frameworks and libraries to reduce licensing costs');
    recs.push('• Implement MVP approach focusing on core features first');
    recs.push('• Consider no-code/low-code platforms for rapid prototyping');
  }
  
  recs.push('• Implement CI/CD pipelines for faster deployment cycles');
  recs.push('• Use cloud services for scalable infrastructure');
  recs.push('• Adopt agile methodology with 2-week sprints');
  
  if (input.industry.toLowerCase() === 'software') {
    recs.push('• Integrate AI/ML for intelligent project estimation');
    recs.push('• Add real-time collaboration features');
  }
  
  if (input.industry.toLowerCase() === 'healthcare') {
    recs.push('• Implement telemedicine capabilities');
    recs.push('• Add GDPR/HIPAA compliance features');
  }
  
  return recs.join('\n');
}

function getStrengths(input: ProjectInput, budget: number, timeline: number): string {
  const strengths = [];
  if (budget >= 50000) strengths.push('Adequate funding');
  if (timeline >= 8) strengths.push('Sufficient development time');
  strengths.push('Clear project vision');
  if (input.description.length > 30) strengths.push('Well-defined requirements');
  return strengths.join(', ');
}

function getWeaknesses(input: ProjectInput, budget: number, timeline: number): string {
  const weaknesses = [];
  if (budget < 30000) weaknesses.push('Limited budget');
  if (timeline < 6) weaknesses.push('Tight timeline');
  if (input.description.length < 20) weaknesses.push('Vague requirements');
  return weaknesses.length > 0 ? weaknesses.join(', ') : 'Minimal identified weaknesses';
}

function getOpportunities(input: ProjectInput): string {
  return `Growing ${input.industry} market, Digital transformation trends, Remote work adoption`;
}

function getThreats(input: ProjectInput): string {
  return `Market competition, Technology changes, Economic uncertainties`;
}

// 1. FAST AI: Initial Quick Scan
export const runQuickScan = async (input: ProjectInput): Promise<string> => {
  try {
    const country = COUNTRIES.find(c => c.code === input.location);
    const costInfo = calculateEstimatedCost(input.budget, input.location);

    const prompt = `
      You are a senior project analyst. Provide a concise, 2-sentence initial impression
      of the feasibility of this project idea. Be direct and realistic.

      Project: ${input.name}
      Description: ${input.description}
      Industry: ${input.industry}
      Budget: ${input.budget}
      Location: ${country?.name || input.location} (estimated cost: ${costInfo.currency} ${costInfo.estimatedCost})
    `;

    const responseText = await generateMockResponse(prompt, input);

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

    const prompt = `
      You are a market research expert. Based on your knowledge of the ${country?.name || input.location} market, analyze general market trends,
      competitor landscape, and potential factors relevant to the feasibility of this project.
      Consider local economic conditions, consumer behavior, and regulatory environment.
      Summarize the key findings in 3 bullet points.

      Project: ${input.name}
      Industry: ${input.industry}
      Description: ${input.description}
      Location: ${country?.name || input.location}
    `;

    const responseText = await generateMockResponse(prompt, input);

    return {
      summary: responseText || "No market data generated.",
      sources: [],
    };
  } catch (error) {
    console.error("Market research error:", error);
    throw error;
  }
};

// 3. DEEP ANALYSIS
export const runDeepAnalysis = async (input: ProjectInput, marketContext: string): Promise<string> => {
  try {
    const country = COUNTRIES.find(c => c.code === input.location);
    const costInfo = calculateEstimatedCost(input.budget, input.location);

    const prompt = `
      Conduct a comprehensive Feasibility Analysis Report for the following project.

      PROJECT DETAILS:
      Name: ${input.name}
      Industry: ${input.industry}
      Description: ${input.description}
      Budget: ${input.budget}
      Timeline: ${input.timeline}
      Location: ${country?.name || input.location}
      Cost Estimation: ${costInfo.currency} ${costInfo.estimatedCost} (USD equivalent: $${costInfo.usdEquivalent})

      MARKET CONTEXT:
      ${marketContext}

      Your task is to provide a detailed analysis of the viability of this project.
      Structure the report in Markdown with the following sections:
      1. Executive Summary
      2. Market Feasibility
      3. Technical/Operational Feasibility
      4. Financial Viability & Budget Analysis (include cost comparison with USD equivalent)
      5. Risk Assessment (SWOT Analysis)
      6. Final Recommendation & Score (0-100)
    `;

    const responseText = await generateMockResponse(prompt, input);

    return responseText || "Could not generate deep analysis.";
  } catch (error) {
    console.error("Deep analysis error:", error);
    throw error;
  }
};