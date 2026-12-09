import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, FolderOpen, Wand2, RefreshCw, Sparkles, Clock } from 'lucide-react';
import ProjectCard from '../components/ProjectCard';
import { apiService } from '../services/api';
import { useTheme } from '../context/ThemeContext';

export default function History() {
  const { isLight } = useTheme();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await apiService.getHistory(50);
      setProjects(data);
    } catch (err) {
      console.error("Failed to load history:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProjects = projects.filter(p => {
    const name = (p.project_name || p.project_id).toLowerCase();
    return name.includes(searchTerm.toLowerCase());
  });

  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 font-['Manrope',sans-serif] ${
      isLight ? 'text-slate-800' : 'text-slate-100'
    }`}>
      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b ${
        isLight ? 'border-slate-200' : 'border-white/[0.08]'
      }`}>
        <div>
          <h1 className={`text-2xl font-[760] tracking-tight flex items-center ${
            isLight ? 'text-slate-900' : 'text-slate-100'
          }`}>
            Processing History
            <Clock className="w-5 h-5 ml-2.5 text-[#e6005a] inline" />
          </h1>
          <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
            Browse and retrieve previous studio photo projects and cleaned assets
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Search Bar */}
          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-9 pr-4 py-2 text-xs border rounded-xl focus:outline-none focus:border-[#e6005a] focus:ring-1 focus:ring-[#e6005a]/30 shadow-inner ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-800 placeholder-slate-400'
                  : 'bg-[#16171b] border-white/[0.1] text-slate-100 placeholder-slate-500'
              }`}
            />
          </div>

          <button
            onClick={loadHistory}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isLight
                ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                : 'border-white/[0.1] bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08]'
            }`}
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#e6005a]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="text-center py-24 bg-[#16171b]/60 rounded-3xl border border-white/[0.08] text-slate-400 text-sm">
          Loading history records...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="text-center py-20 bg-[#16171b]/60 rounded-3xl border border-white/[0.08] text-slate-400 p-8 backdrop-blur-xl">
          <FolderOpen className="w-12 h-12 mx-auto mb-3 text-slate-600" />
          <h3 className="font-semibold text-slate-200">No projects found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchTerm ? 'No projects match your search query.' : 'Upload photos in the editor to start building your studio history.'}
          </p>
          <div className="mt-6">
            <Link
              to="/editor"
              className="inline-flex items-center px-5 py-2 rounded-full bg-[#e6005a] hover:bg-[#d90055] text-white text-xs font-bold shadow-lg shadow-[#e6005a]/30 transition-all"
            >
              <Wand2 className="w-3.5 h-3.5 mr-1.5" />
              Start First Project
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.project_id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
