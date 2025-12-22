import React from 'react';
import { MarketResearchResult, AnalysisStage, COUNTRIES, ProjectInput } from '../types';
import { calculateEstimatedCost, suggestTimeline } from '../services/geminiService';
import { ExportReport } from './ExportReport';
import { ExternalLink, BrainCircuit, Zap, Globe, CheckCircle2, AlertCircle, DollarSign } from 'lucide-react';

interface Props {
  stage: AnalysisStage;
  quickScanResult: string | null;
  marketData: MarketResearchResult | null;
  deepAnalysisReport: string | null;
  location?: string;
  budget?: string;
  projectInput?: ProjectInput;
  errorMessage?: string | null;
}

export const AnalysisView: React.FC<Props> = ({ stage, quickScanResult, marketData, deepAnalysisReport, location, budget, projectInput, errorMessage }) => {
  
  const isThinking = stage === AnalysisStage.DEEP_THINKING;

  if (stage === AnalysisStage.IDLE) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 p-12 text-center bg-white rounded-xl border border-slate-200 border-dashed">
        <BrainCircuit className="w-16 h-16 mb-4 text-slate-300" />
        <h3 className="text-xl font-semibold text-slate-600">Ready to Analyze</h3>
        <p className="max-w-md mt-2">Submit your project details to start the multi-stage AI feasibility study.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-6 overflow-y-auto pr-2 pb-10">
      
      {/* 1. Quick Scan Section */}
      {(quickScanResult || stage === AnalysisStage.QUICK_SCAN) && (
        <div className={`bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-5 shadow-sm transition-all duration-500 ${stage === AnalysisStage.QUICK_SCAN ? 'animate-pulse' : ''}`}>
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
            <h3 className="font-semibold text-slate-800">Initial AI Impression</h3>
          </div>
          <p className="text-slate-700 leading-relaxed font-medium">
            {quickScanResult || "Scanning project parameters..."}
          </p>
        </div>
      )}

      {/* 2. Market Context Section */}
      {(marketData || stage === AnalysisStage.MARKET_RESEARCH) && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-emerald-500" />
              <h3 className="font-semibold text-slate-800">Market Analysis</h3>
            </div>
            {location && (
              <span className="text-sm text-slate-500 bg-slate-100 px-2 py-1 rounded">
                {COUNTRIES.find(c => c.code === location)?.name || location}
              </span>
            )}
          </div>

          {/* Enhanced Cost Estimation Section */}
          {location && budget && projectInput && (
            <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <DollarSign className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold text-blue-800">Smart Cost Analysis</h4>
              </div>
              {(() => {
                const country = COUNTRIES.find(c => c.code === location);
                const costInfo = calculateEstimatedCost(budget, location, projectInput.experienceLevel, projectInput.complexity);
                const suggestedMonths = suggestTimeline(projectInput);
                if (country && costInfo.estimatedCost > 0) {
                  return (
                    <div className="grid grid-cols-2 gap-4 text-sm text-blue-700">
                      <div className="space-y-2">
                        <p><strong>Original Budget:</strong> {budget}</p>
                        <p><strong>Adjusted Cost:</strong> {country.currency} {costInfo.estimatedCost.toLocaleString()}</p>
                        <p><strong>USD Equivalent:</strong> ${costInfo.usdEquivalent.toLocaleString()}</p>
                      </div>
                      <div className="space-y-2">
                        <p><strong>Proposed Timeline:</strong> {projectInput.timeline} months</p>
                        <p><strong>AI Suggested:</strong> {suggestedMonths} months</p>
                        <p><strong>Team Experience:</strong> {projectInput.experienceLevel}</p>
                      </div>
                      <div className="col-span-2 text-xs text-blue-600 bg-blue-100 p-2 rounded mt-2">
                        <strong>Factors:</strong> {country.name} location ({country.costMultiplier}x), 
                        {projectInput.experienceLevel} team, {projectInput.complexity} complexity
                      </div>
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          )}
          
          {!marketData ? (
             <div className="flex items-center gap-3 text-slate-500 text-sm">
                <div className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-emerald-500 animate-spin"></div>
                Analyzing market trends...
             </div>
          ) : (
            <div>
              <div className="prose prose-sm prose-slate mb-4 text-slate-600">
                {marketData.summary}
              </div>
              {marketData.sources.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {marketData.sources.slice(0, 4).map((source, idx) => (
                    source.web && (
                      <a 
                        key={idx}
                        href={source.web.uri}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full text-xs text-slate-600 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span className="truncate max-w-[150px]">{source.web.title}</span>
                      </a>
                    )
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. Deep Analysis Section */}
      {(deepAnalysisReport || stage === AnalysisStage.DEEP_THINKING || stage === AnalysisStage.COMPLETE) && (
        <div className="bg-gradient-to-br from-white to-slate-50 border border-slate-200 rounded-xl p-6 shadow-lg relative overflow-hidden">
          {/* Thinking Indicator */}
          {isThinking && (
             <div className="absolute top-0 left-0 w-full h-1 bg-indigo-100">
               <div className="h-full bg-indigo-500 animate-progress-indeterminate"></div>
             </div>
          )}

          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <BrainCircuit className={`w-7 h-7 ${isThinking ? 'text-indigo-600 animate-pulse' : 'text-indigo-600'}`} />
              <div>
                <h3 className="font-bold text-xl text-slate-800">
                  {projectInput?.name ? `${projectInput.name} - Feasibility Report` : 
                   isThinking ? "Analyzing Your Project..." : "Comprehensive Feasibility Report"}
                </h3>
                {projectInput?.projectType && (
                  <p className="text-sm text-slate-600 mt-1">
                    {projectInput.projectType} • {projectInput.industry}
                  </p>
                )}
              </div>
            </div>
            {stage === AnalysisStage.COMPLETE && (
              <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Analysis Complete
              </span>
            )}
          </div>

          {!deepAnalysisReport ? (
             <div className="py-16 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 relative mb-6">
                  <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <p className="text-slate-700 font-semibold text-lg">Analyzing Your Project</p>
                <p className="text-slate-500 text-sm mt-2 max-w-md">
                  Our AI is conducting a comprehensive feasibility analysis considering market trends, technical requirements, and financial projections.
                </p>
                {projectInput && (
                  <div className="mt-4 p-3 bg-indigo-50 rounded-lg text-sm text-indigo-700">
                    <p><strong>Project:</strong> {projectInput.name}</p>
                    <p><strong>Type:</strong> {projectInput.projectType}</p>
                    <p><strong>Timeline:</strong> {projectInput.timeline} months (AI suggests: {suggestTimeline(projectInput)} months)</p>
                  </div>
                )}
             </div>
          ) : (
            <div className="max-w-none text-slate-700">
              <div className="space-y-3">
                {deepAnalysisReport
                  .replace(/&amp;/g, '&')
                  .replace(/&lt;/g, '<')
                  .replace(/&gt;/g, '>')
                  .replace(/&quot;/g, '"')
                  .replace(/&#x27;/g, "'")
                  .replace(/\\\*/g, '*')
                  .split('\n')
                  .filter(line => {
                    const trimmed = line.trim();
                    return trimmed !== '' && 
                           !trimmed.startsWith('Prepared by:') &&
                           !trimmed.startsWith('Prepared for:') &&
                           !trimmed.startsWith('Date:') &&
                           !trimmed.match(/^\s*~\d+/);
                  })
                  .map((line, i) => {
                    let trimmedLine = line.trim();
                    
                    // Handle main headers (# Title)
                    if (trimmedLine.startsWith('# ')) {
                      return (
                        <h2 key={i} className="text-xl font-bold text-slate-900 mt-6 mb-3 pb-2 border-b-2 border-indigo-200">
                          {trimmedLine.replace(/^#\s*/, '').replace(/\d+\.\d+\s*/, '')}
                        </h2>
                      );
                    }
                    
                    // Handle numbered sections (1. 2. 3.)
                    if (trimmedLine.match(/^\d+\.\s+[A-Z]/)) {
                      return (
                        <h2 key={i} className="text-xl font-bold text-slate-900 mt-6 mb-3 pb-2 border-b-2 border-indigo-200">
                          {trimmedLine}
                        </h2>
                      );
                    }
                    
                    // Handle bullet points
                    if (trimmedLine.match(/^\d+\./)) {
                      return (
                        <div key={i} className="ml-4 text-slate-700 mb-1">
                          • {trimmedLine.replace(/^\d+\.\s*/, '')}
                        </div>
                      );
                    }
                    
                    // Handle regular text
                    return (
                      <p key={i} className="text-slate-700 leading-relaxed mb-2">
                        {trimmedLine.split('**').map((part, j) => 
                          j % 2 === 1 ? <strong key={j} className="font-semibold text-slate-900">{part}</strong> : part
                        )}
                      </p>
                    );
                  })
                  .filter(Boolean)}
              </div>
            </div>
          )}
          
          {/* Export Options */}
          {stage === AnalysisStage.COMPLETE && projectInput && quickScanResult && marketData && deepAnalysisReport && (
            <ExportReport
              projectInput={projectInput}
              quickScan={quickScanResult}
              marketData={marketData}
              deepAnalysis={deepAnalysisReport}
            />
          )}
        </div>
      )}
      
      {stage === AnalysisStage.ERROR && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-red-700">
          <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">An error occurred during the analysis.</p>
            {errorMessage && <p className="text-sm mt-1 opacity-90">{errorMessage}</p>}
          </div>
        </div>
      )}
    </div>
  );
};