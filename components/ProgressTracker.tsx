import React from 'react';
import { AnalysisStage } from '../types';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

interface Props {
  currentStage: AnalysisStage;
}

const stages = [
  { key: AnalysisStage.QUICK_SCAN, label: 'Quick Scan', description: 'Initial assessment' },
  { key: AnalysisStage.MARKET_RESEARCH, label: 'Market Research', description: 'Industry analysis' },
  { key: AnalysisStage.DEEP_THINKING, label: 'Deep Analysis', description: 'Comprehensive report' },
  { key: AnalysisStage.COMPLETE, label: 'Complete', description: 'Analysis finished' }
];

export const ProgressTracker: React.FC<Props> = ({ currentStage }) => {
  const getCurrentStageIndex = () => {
    return stages.findIndex(stage => stage.key === currentStage);
  };

  const getStageStatus = (index: number) => {
    const currentIndex = getCurrentStageIndex();
    if (currentIndex > index) return 'completed';
    if (currentIndex === index) return 'current';
    return 'pending';
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6">
      <h3 className="font-semibold text-slate-800 mb-3">Analysis Progress</h3>
      <div className="space-y-3">
        {stages.map((stage, index) => {
          const status = getStageStatus(index);
          return (
            <div key={stage.key} className="flex items-center gap-3">
              <div className={`flex-shrink-0 ${
                status === 'completed' ? 'text-green-600' :
                status === 'current' ? 'text-indigo-600' : 'text-slate-300'
              }`}>
                {status === 'completed' ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : status === 'current' ? (
                  <Clock className="w-5 h-5 animate-pulse" />
                ) : (
                  <Circle className="w-5 h-5" />
                )}
              </div>
              <div className="flex-1">
                <div className={`font-medium text-sm ${
                  status === 'completed' ? 'text-green-700' :
                  status === 'current' ? 'text-indigo-700' : 'text-slate-500'
                }`}>
                  {stage.label}
                </div>
                <div className="text-xs text-slate-500">{stage.description}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};