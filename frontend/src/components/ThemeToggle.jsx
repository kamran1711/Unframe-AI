import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ className = '', onToggle = null }) {
  const { theme, isLight, setTheme } = useTheme();

  const handleSet = (newTheme) => {
    setTheme(newTheme);
    if (onToggle) onToggle(newTheme);
  };

  return (
    <div
      className={`flex items-center p-0.5 rounded-lg border transition-all select-none ${
        isLight
          ? 'bg-slate-100 border-slate-300/80 shadow-inner'
          : 'bg-black/50 border-white/10'
      } ${className}`}
      title={isLight ? "Light Theme Active (Click Moon for Dark)" : "Dark Theme Active (Click Sun for Light)"}
    >
      <button
        type="button"
        onClick={() => handleSet('light')}
        className={`p-1 rounded-md transition-all cursor-pointer ${
          isLight
            ? 'bg-white text-amber-500 shadow-xs scale-105'
            : 'text-slate-500 hover:text-slate-300'
        }`}
        title="Enable Light Theme"
        aria-label="Enable Light Theme"
      >
        <Sun className="w-3.5 h-3.5 stroke-[2.2]" />
      </button>
      <button
        type="button"
        onClick={() => handleSet('dark')}
        className={`p-1 rounded-md transition-all cursor-pointer ${
          !isLight
            ? 'bg-[#1b1c20] text-[#e6005a] shadow-xs scale-105'
            : 'text-slate-400 hover:text-slate-600'
        }`}
        title="Enable Dark Theme"
        aria-label="Enable Dark Theme"
      >
        <Moon className="w-3.5 h-3.5 stroke-[2.2]" />
      </button>
    </div>
  );
}
