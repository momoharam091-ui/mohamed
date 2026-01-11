
import React, { useState, useEffect } from 'react';
import { Match, MatchStatus } from '../types';

interface Props {
  match: Match;
  onClick?: () => void;
}

const TeamCrest = React.memo(({ src, name }: { src: string, name: string }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Preload image to avoid flickering
  useEffect(() => {
    if (!src) {
      setError(true);
      setLoading(false);
      return;
    }
    const img = new Image();
    img.src = src;
    img.onload = () => setLoading(false);
    img.onerror = () => {
      setError(true);
      setLoading(false);
    };
  }, [src]);

  return (
    <div className="flex flex-col items-center gap-2 group flex-1">
      <div className="relative">
        <div className="absolute -inset-2 bg-gradient-to-tr from-green-500/20 to-transparent rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div className="w-16 h-16 bg-white/95 rounded-2xl p-2 shadow-[0_8px_20px_rgba(0,0,0,0.4)] border border-white/20 relative overflow-hidden flex items-center justify-center transition-all duration-300">
          {loading && !error && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-100/10">
              <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          <img 
            src={error ? `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=f1f5f9&color=0f172a&bold=true` : src} 
            alt={name} 
            className={`w-full h-full object-contain transform group-hover:scale-110 transition-all duration-500 ${loading ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}`}
          />
        </div>
      </div>
      <span className="text-[11px] font-black text-slate-100 truncate w-24 text-center leading-tight drop-shadow-sm group-hover:text-green-400 transition-colors">
        {name}
      </span>
    </div>
  );
});

export const MatchCard: React.FC<Props> = React.memo(({ match, onClick }) => {
  const isLive = match.status === MatchStatus.LIVE;

  return (
    <div 
      onClick={onClick}
      className="glass rounded-3xl p-5 mb-4 cursor-pointer border border-white/5 hover:border-green-500/40 hover:bg-slate-900/90 transition-all duration-500 group active:scale-[0.98] relative overflow-hidden shadow-xl"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none group-hover:bg-green-500/10 transition-colors"></div>
      
      <div className="flex justify-between items-center mb-4 relative z-10">
        <div className="flex items-center gap-2 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
           <div className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
           <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider">{match.league}</span>
        </div>
        {isLive ? (
          <div className="flex items-center gap-2 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/20 shadow-sm">
             <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span className="text-[10px] text-red-500 font-black">{match.minute}'</span>
          </div>
        ) : (
          <span className="text-[11px] text-slate-400 font-black glass px-2 py-0.5 rounded-md border border-white/5">{match.time}</span>
        )}
      </div>

      <div className="flex items-center justify-between relative z-10">
        <TeamCrest src={match.homeLogo} name={match.homeTeam} />

        <div className="flex flex-col items-center px-2">
          <div className="text-3xl font-black tracking-tighter flex items-center gap-4">
            <span className={`drop-shadow-md transition-colors ${match.homeScore > match.awayScore ? 'text-green-500' : 'text-white'}`}>{match.homeScore}</span>
            <span className="text-slate-700 font-light opacity-50">-</span>
            <span className={`drop-shadow-md transition-colors ${match.awayScore > match.homeScore ? 'text-green-500' : 'text-white'}`}>{match.awayScore}</span>
          </div>
          <div className={`mt-3 px-4 py-1 rounded-full text-[9px] font-black tracking-[0.2em] uppercase transition-all ${
            isLive ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'bg-slate-800/80 text-slate-400 border border-white/5 group-hover:text-slate-200'
          }`}>
            {match.status}
          </div>
        </div>

        <TeamCrest src={match.awayLogo} name={match.awayTeam} />
      </div>
    </div>
  );
});
