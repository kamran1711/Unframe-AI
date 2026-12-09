import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, ArrowRight, Wand2 } from 'lucide-react';
import { apiService } from '../services/api';
import { useTheme } from '../context/ThemeContext';

export default function ProjectCard({ project }) {
  const { isLight } = useTheme();
  const originalUrl = apiService.getImageUrl(project.original_image_url);
  const outputUrl = project.output_image_url ? apiService.getImageUrl(project.output_image_url) : null;

  const dateStr = project.created_at ? new Date(project.created_at).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }) : 'Recently';

  return (
    <div className={`rounded-2xl border transition-all duration-300 group flex flex-col font-['Manrope',sans-serif] overflow-hidden ${
      isLight
        ? 'bg-white border-slate-200/90 hover:border-[#e6005a]/50 shadow-xs hover:shadow-lg'
        : 'bg-[#16171b]/80 border-white/[0.08] hover:border-[#e6005a]/50 shadow-xl hover:shadow-[#e6005a]/10 backdrop-blur-xl'
    }`}>
      {/* Thumbnail */}
      <div className="relative aspect-4/3 bg-black/50 overflow-hidden">
        <img
          src={outputUrl || originalUrl}
          alt={project.project_name || "Project"}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {project.status === 'completed' ? (
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#e6005a] backdrop-blur-md text-white text-[10px] font-bold tracking-wide uppercase flex items-center shadow-md">
            <CheckCircle2 className="w-3 h-3 mr-1 stroke-[2.5]" />
            Cleaned
          </div>
        ) : (
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[10px] font-bold tracking-wide uppercase shadow-md">
            Uploaded
          </div>
        )}
      </div>

      {/* Info Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 className={`font-bold text-xs sm:text-sm truncate ${isLight ? 'text-slate-900' : 'text-white'}`} title={project.project_name}>
            {project.project_name || `Project ${project.project_id?.slice(0, 8)}`}
          </h3>

          <div className="mt-1.5 flex items-center text-[11px] text-slate-400 space-x-2">
            <span className="flex items-center">
              <Calendar className="w-3 h-3 mr-1 text-slate-500" />
              {dateStr}
            </span>
            {project.width && project.height && (
              <span>• {project.width}×{project.height}px</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className={`pt-2.5 border-t flex items-center justify-between ${
          isLight ? 'border-slate-100' : 'border-white/[0.06]'
        }`}>
          <Link
            to={`/result?id=${project.project_id}`}
            className="text-xs font-bold text-[#e6005a] hover:text-[#ff2b7a] flex items-center space-x-1 group-hover:translate-x-0.5 transition-transform"
          >
            <span>View Result</span>
            <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
          </Link>

          <Link
            to={`/editor?id=${project.project_id}`}
            className={`p-1.5 rounded-lg transition-colors ${
              isLight ? 'bg-slate-100 hover:bg-[#e6005a]/10 hover:text-[#e6005a] text-slate-700' : 'bg-white/[0.04] hover:bg-[#e6005a]/20 hover:text-[#e6005a] text-slate-300'
            }`}
            title="Edit in Studio"
          >
            <Wand2 className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
