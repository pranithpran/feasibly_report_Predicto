import React, { useState } from 'react';
import { ProjectInput, COUNTRIES } from '../types';
import { DynamicProjectForm } from './DynamicProjectForm';
import { suggestTimeline } from '../services/geminiService';
import { Rocket, DollarSign, Clock, FileText, MapPin, AlertCircle, Lightbulb } from 'lucide-react';

interface ExtendedProjectInput extends ProjectInput {
  currency: string;
}

// Helper function to calculate estimated costs based on location
function calculateEstimatedCost(budget: string, location: string): { estimatedCost: number; currency: string; usdEquivalent: number } {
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

interface Props {
  onSubmit: (data: ProjectInput) => void;
  isLoading: boolean;
}

export const ProjectForm: React.FC<Props> = ({ onSubmit, isLoading }) => {
  const [data, setData] = useState<ProjectInput>({
    name: '',
    description: '',
    industry: '',
    projectType: '',
    budget: '',
    timeline: '',
    location: 'US',
    teamSize: '',
    experienceLevel: '',
    complexity: '',
    targetAudience: '',
    hasApiIntegration: false,
  });
  
  const [errors, setErrors] = useState<Partial<ProjectInput>>({});

  
  const handleFieldChange = (field: keyof ProjectInput, value: string | boolean) => {
    setData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };
  
  const validateForm = (): boolean => {
    const newErrors: Partial<ProjectInput> = {};
    
    if (!data.name.trim()) newErrors.name = 'Project name is required';
    if (!data.projectType.trim()) newErrors.projectType = 'Project type is required';
    if (!data.description.trim() || data.description.length < 20) {
      newErrors.description = 'Description must be at least 20 characters';
    }
    if (!data.industry.trim()) newErrors.industry = 'Industry is required';
    if (!data.teamSize.trim()) newErrors.teamSize = 'Team size is required';
    if (!data.experienceLevel.trim()) newErrors.experienceLevel = 'Experience level is required';
    if (!data.complexity.trim()) newErrors.complexity = 'Project complexity is required';
    if (!data.targetAudience.trim()) newErrors.targetAudience = 'Target audience is required';
    if (!data.budget.trim() || parseFloat(data.budget.replace(/[^\d.]/g, '')) <= 0) {
      newErrors.budget = 'Valid budget is required';
    }
    if (!data.timeline.trim() || parseInt(data.timeline) <= 0) {
      newErrors.timeline = 'Valid timeline is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    handleFieldChange(name as keyof ProjectInput, value);
  };

  const getSuggestedTimeline = () => {
    if (data.projectType && data.experienceLevel && data.complexity && data.teamSize) {
      return suggestTimeline(data);
    }
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    onSubmit(data);
  };



  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Rocket className="w-6 h-6 text-indigo-600" />
          New Analysis
        </h2>
        <p className="text-slate-500 text-sm mt-1">
          Enter your project details to begin the feasibility study.
        </p>
      </div>

      {/* Dynamic Project Configuration */}
      <DynamicProjectForm 
        data={data}
        onChange={handleFieldChange}
        errors={errors}
        isLoading={isLoading}
      />
      
      <form onSubmit={handleSubmit} className="space-y-4 flex-1 overflow-y-auto pr-2">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Project Name</label>
          <input
            type="text"
            name="name"
            required
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
            placeholder="e.g. Eco-Friendly Coffee Chain"
            value={data.name}
            onChange={handleChange}
            disabled={isLoading}
          />
          {errors.name && (
            <div className="flex items-center gap-1 mt-1 text-red-600 text-xs">
              <AlertCircle className="w-3 h-3" />
              {errors.name}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Industry / Sector</label>
          <input
            type="text"
            name="industry"
            required
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
            placeholder="e.g. Food & Beverage, Healthcare, Education"
            value={data.industry}
            onChange={handleChange}
            disabled={isLoading}
          />
          {errors.industry && (
            <div className="flex items-center gap-1 mt-1 text-red-600 text-xs">
              <AlertCircle className="w-3 h-3" />
              {errors.industry}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Estimated Budget</label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-400 font-medium">
                {COUNTRIES.find(c => c.code === data.location)?.symbol || '$'}
              </span>
              <input
                type="text"
                name="budget"
                required
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                placeholder={`e.g. ${COUNTRIES.find(c => c.code === data.location)?.symbol || '$'}50,000`}
                value={data.budget}
                onChange={handleChange}
                disabled={isLoading}
              />
              {errors.budget && (
                <div className="flex items-center gap-1 mt-1 text-red-600 text-xs">
                  <AlertCircle className="w-3 h-3" />
                  {errors.budget}
                </div>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Timeline (months)</label>
            <div className="relative">
              <Clock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="number"
                name="timeline"
                required
                min="1"
                max="36"
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                placeholder="6"
                value={data.timeline}
                onChange={handleChange}
                disabled={isLoading}
              />
              {errors.timeline && (
                <div className="flex items-center gap-1 mt-1 text-red-600 text-xs">
                  <AlertCircle className="w-3 h-3" />
                  {errors.timeline}
                </div>
              )}
              {getSuggestedTimeline() && (
                <div className="flex items-center gap-1 mt-1 text-indigo-600 text-xs">
                  <Lightbulb className="w-3 h-3" />
                  AI suggests: {getSuggestedTimeline()} months
                </div>
              )}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <select
              name="location"
              required
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none bg-white"
              value={data.location}
              onChange={handleChange}
              disabled={isLoading}
            >
              {COUNTRIES.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name} ({country.currency})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Project Description</label>
          <div className="relative">
            <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <textarea
              name="description"
              required
              rows={8}
              maxLength={1000}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none resize-none"
              placeholder="Describe your idea in detail. What is the goal? Who is the target audience?"
              value={data.description}
              onChange={handleChange}
              disabled={isLoading}
            />
            <div className="text-xs text-slate-500 mt-1">
              {data.description.length}/1000 characters (minimum 20)
            </div>
            {errors.description && (
              <div className="flex items-center gap-1 mt-1 text-red-600 text-xs">
                <AlertCircle className="w-3 h-3" />
                {errors.description}
              </div>
            )}
          </div>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 px-4 rounded-lg text-white font-medium text-lg transition-all shadow-md ${
              isLoading
                ? 'bg-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg active:transform active:scale-[0.98]'
            }`}
          >
            {isLoading ? 'Processing...' : 'Analyze Feasibility'}
          </button>
        </div>
      </form>
    </div>
  );
};
