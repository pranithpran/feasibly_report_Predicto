import React from 'react';
import { ProjectInput, PROJECT_TYPES, EXPERIENCE_LEVELS, COMPLEXITY_LEVELS } from '../types';
import { Briefcase, Users, Target, Settings, Zap, Globe } from 'lucide-react';

interface Props {
  data: ProjectInput;
  onChange: (field: keyof ProjectInput, value: string | boolean) => void;
  errors: Partial<ProjectInput>;
  isLoading: boolean;
}

export const DynamicProjectForm: React.FC<Props> = ({ data, onChange, errors, isLoading }) => {
  return (
    <div className="space-y-6">
      {/* Project Type Selection */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          <Briefcase className="inline w-4 h-4 mr-1" />
          Project Type
        </label>
        <select
          value={data.projectType}
          onChange={(e) => onChange('projectType', e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none bg-white"
          disabled={isLoading}
        >
          <option value="">Select project type...</option>
          {PROJECT_TYPES.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
        {errors.projectType && (
          <p className="text-red-600 text-xs mt-1">{errors.projectType}</p>
        )}
      </div>

      {/* Team Configuration */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Users className="inline w-4 h-4 mr-1" />
            Team Size
          </label>
          <select
            value={data.teamSize}
            onChange={(e) => onChange('teamSize', e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none bg-white"
            disabled={isLoading}
          >
            <option value="">Select size...</option>
            <option value="1">Solo (1 person)</option>
            <option value="2">Small (2-3 people)</option>
            <option value="4">Medium (4-6 people)</option>
            <option value="8">Large (7-10 people)</option>
            <option value="12">Enterprise (10+ people)</option>
          </select>
          {errors.teamSize && (
            <p className="text-red-600 text-xs mt-1">{errors.teamSize}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Zap className="inline w-4 h-4 mr-1" />
            Experience Level
          </label>
          <select
            value={data.experienceLevel}
            onChange={(e) => onChange('experienceLevel', e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none bg-white"
            disabled={isLoading}
          >
            <option value="">Select level...</option>
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
          {errors.experienceLevel && (
            <p className="text-red-600 text-xs mt-1">{errors.experienceLevel}</p>
          )}
        </div>
      </div>

      {/* Project Complexity */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          <Settings className="inline w-4 h-4 mr-1" />
          Project Complexity
        </label>
        <div className="grid grid-cols-2 gap-3">
          {COMPLEXITY_LEVELS.map((level) => (
            <label
              key={level.value}
              className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all ${
                data.complexity === level.value
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-slate-300 hover:border-slate-400'
              }`}
            >
              <input
                type="radio"
                name="complexity"
                value={level.value}
                checked={data.complexity === level.value}
                onChange={(e) => onChange('complexity', e.target.value)}
                className="sr-only"
                disabled={isLoading}
              />
              <div className="flex-1">
                <div className="font-medium text-sm">{level.label}</div>
                <div className="text-xs text-slate-500">
                  {level.multiplier}x timeline factor
                </div>
              </div>
            </label>
          ))}
        </div>
        {errors.complexity && (
          <p className="text-red-600 text-xs mt-1">{errors.complexity}</p>
        )}
      </div>

      {/* Target Audience */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          <Target className="inline w-4 h-4 mr-1" />
          Target Audience
        </label>
        <input
          type="text"
          value={data.targetAudience}
          onChange={(e) => onChange('targetAudience', e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
          placeholder="e.g. Small businesses, Students, Healthcare professionals"
          disabled={isLoading}
        />
        {errors.targetAudience && (
          <p className="text-red-600 text-xs mt-1">{errors.targetAudience}</p>
        )}
      </div>

      {/* API Integration */}
      <div>
        <label className="flex items-center gap-3 p-3 border border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50 transition-all">
          <input
            type="checkbox"
            checked={data.hasApiIntegration}
            onChange={(e) => onChange('hasApiIntegration', e.target.checked)}
            className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
            disabled={isLoading}
          />
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-slate-600" />
            <span className="text-sm font-medium text-slate-700">
              Requires API Integration
            </span>
          </div>
        </label>
        <p className="text-xs text-slate-500 mt-1">
          Check if your project needs to connect with external services or APIs
        </p>
      </div>
    </div>
  );
};