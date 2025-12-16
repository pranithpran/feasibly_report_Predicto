import React from 'react';
import { ProjectInput } from '../types';
import { Smartphone, Heart, GraduationCap, ShoppingCart, Code } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  industry: string;
  description: string;
  icon: React.ReactNode;
  budget: string;
  timeline: string;
}

const templates: Template[] = [
  {
    id: 'mobile-app',
    name: 'Social Media App',
    industry: 'Software',
    description: 'A platform for connecting people through shared interests and real-time messaging',
    icon: <Smartphone className="w-5 h-5" />,
    budget: '75000',
    timeline: '8'
  },
  {
    id: 'healthcare',
    name: 'Telemedicine Platform',
    industry: 'Healthcare',
    description: 'Remote consultation platform connecting patients with healthcare providers',
    icon: <Heart className="w-5 h-5" />,
    budget: '120000',
    timeline: '12'
  },
  {
    id: 'education',
    name: 'Online Learning Platform',
    industry: 'Education',
    description: 'Interactive e-learning platform with video courses and assessments',
    icon: <GraduationCap className="w-5 h-5" />,
    budget: '90000',
    timeline: '10'
  },
  {
    id: 'ecommerce',
    name: 'Marketplace Platform',
    industry: 'E-commerce',
    description: 'Multi-vendor marketplace for local businesses and artisans',
    icon: <ShoppingCart className="w-5 h-5" />,
    budget: '150000',
    timeline: '14'
  },
  {
    id: 'saas',
    name: 'Project Management Tool',
    industry: 'Software',
    description: 'Collaborative project management with time tracking and reporting',
    icon: <Code className="w-5 h-5" />,
    budget: '60000',
    timeline: '6'
  }
];

interface Props {
  onSelectTemplate: (template: Omit<ProjectInput, 'location'>) => void;
}

export const ProjectTemplates: React.FC<Props> = ({ onSelectTemplate }) => {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-medium text-slate-700 mb-3">Quick Start Templates</h3>
      <div className="grid grid-cols-1 gap-2">
        {templates.map((template) => (
          <button
            key={template.id}
            onClick={() => onSelectTemplate({
              name: template.name,
              industry: template.industry,
              description: template.description,
              budget: template.budget,
              timeline: template.timeline
            })}
            className="flex items-center gap-3 p-3 text-left border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-indigo-300 transition-all"
          >
            <div className="text-indigo-600">{template.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-slate-800 text-sm">{template.name}</div>
              <div className="text-xs text-slate-500 truncate">{template.industry}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};