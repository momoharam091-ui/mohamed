
import React, { useState } from 'react';
import { Match, MatchEvent, MatchStatus } from '../types';

interface Props {
  match: Match;
  onBack: () => void;
}

const EventIcon = ({ type }: { type: MatchEvent['type'] }) => {
  switch (type) {
    case 'goal': return <span className="text-xl">⚽</span>;
    case 'yellow_card': return <div className="w-3.5 h-4.5 bg-yellow-400 rounded-sm shadow-md border border-white/20"></div>;
    case 'red_card': return <div className="w-3.5 h-4.5 bg-red-600 rounded-sm shadow-md border border-white/20"></div>;
    case 'substitution': return <span className="text-xl">🔄</span>;
    case 'var': return <span className="text-[9px] font-black bg-slate-800 text-white px-2 py-1 rounded border border-white/10 shadow-sm uppercase">VAR</span>;
    default: return null;
  }
};

const DetailedCrest = ({ src, name }: { src: string, name: string }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative group">
        <div className="absolute -inset-8 bg-green-500/10 rounded-full blur-3xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
        <div className="w-28 h-28 bg-white rounded-[2.5rem] p-4 shadow-[0_15px_40px_rgba(0,0,0,0.6)] relative overflow-hidden flex items-center justify-center border-4 border-slate-900 ring-1 ring-white/10">
          {loading && !error && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-100">
              <div className="w-8 h-8 border-3 border-green-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          <img 
            src={error ? `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=f1f5f9&color=0f172a&bold=true&size=128` : src} 
            alt={name} 
            className={`w-full h-full object-contain transition-all duration-700 ${loading ? 'scale-90 opacity-0' : 'scale-100 opacity-100'}`}
            onLoad={() => setLoading(false)}
            onError={() => {
              setError(true);
              setLoading(false);
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-10 pointer-events-none"></div>
        </div>
      </div>
      <span className="font-black text-xl text-white leading-tight max-w-[140px] text-center drop-shadow-lg">{name}</span>
    </div>
  );
};

export const MatchDetailsView: React.FC<Props> = ({ match, onBack }) => {
  const [activeSubTab, setActiveSubTab] = useState<'events' | 'stats' | 'stream'>('events');
  const isLive = match.status === MatchStatus.LIVE;

  return (
    <div className="min-h-screen bg-slate-950 text-white animate-in fade-in duration-500">
      {/* Header */}
      <div className="p-4 flex items-center justify-between bg-slate-900/60 backdrop-blur-2xl border-b border-white/5 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-12 h-12 flex items-center justify-center hover:bg-white/10 rounded-full transition-all border border-transparent hover:border-white/10 active:scale-90">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex flex-col">
            <span className="font-black text-[10px] text-green-500 uppercase tracking-widest">{match.league}</span>
            <span className="text-[12px] font-bold text-slate-300">{new Date(match.date).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </div>
        </div>
        {isLive && (
           <div className="bg-red-600 text-[10px] font-black px-4 py-1.5 rounded-full animate-pulse shadow-[0_0_20px_rgba(220,38,38,0.4)] ring-2 ring-red-500/20 uppercase tracking-widest">مباشر</div>
        )}
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-b from-slate-900/40 to-slate-950 p-10 text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_75%)] from-green-500/10 pointer-events-none"></div>
        
        <div className="flex justify-around items-center relative z-10">
          <DetailedCrest src={match.homeLogo} name={match.homeTeam} />
          
          <div className="flex flex-col items-center">
            <div className="text-7xl font-black italic tracking-tighter mb-4 flex items-center gap-5 select-none">
               <span className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]">{match.homeScore}</span>
               <span className="text-slate-800 font-light opacity-50">-</span>
               <span className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]">{match.awayScore}</span>
            </div>
            <div className={`px-5 py-1.5 rounded-full text-[12px] font-black tracking-[0.2em] uppercase border ${
              isLive ? 'text-red-500 border-red-500/40 bg-red-500/5 shadow-[0_0_15px_rgba(220,38,38,0.1)]' : 'text-slate-500 border-slate-800 bg-slate-900/80 shadow-inner'
            }`}>
              {isLive ? `${match.minute}'` : match.status}
            </div>
          </div>

          <DetailedCrest src={match.awayLogo} name={match.awayTeam} />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 sticky top-[81px] bg-slate-950/95 backdrop-blur-xl z-40 px-6">
        {['events', 'stats', 'stream'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveSubTab(tab as any)}
            className={`flex-1 py-5 font-black text-[11px] uppercase tracking-[0.15em] transition-all relative ${
              activeSubTab === tab ? 'text-green-500' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {tab === 'events' ? 'الأحداث' : tab === 'stats' ? 'الإحصائيات' : 'البث المباشر'}
            {activeSubTab === tab && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-green-500 rounded-full shadow-[0_-2px_15px_rgba(34,197,94,0.6)]"></div>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-6 pb-24">
        {activeSubTab === 'events' && (
          <div className="space-y-8 relative before:absolute before:right-[23.5px] before:top-4 before:bottom-0 before:w-1 before:bg-slate-900/50 before:rounded-full">
            {match.events?.sort((a,b) => b.minute - a.minute).map((event, idx) => (
              <div key={idx} className={`flex items-start gap-6 ${event.team === 'home' ? '' : 'flex-row-reverse text-left'} group`}>
                <div className="relative z-10 w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center font-black text-sm shadow-2xl text-green-500 group-hover:scale-110 transition-transform">
                  {event.minute}'
                </div>
                <div className="flex-1 glass p-5 rounded-2xl border border-white/5 shadow-xl group-hover:border-green-500/30 transition-all">
                  <div className={`flex items-center gap-4 mb-2 ${event.team === 'home' ? '' : 'flex-row-reverse'}`}>
                    <EventIcon type={event.type} />
                    <span className="font-black text-base text-slate-100">{event.player}</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">{event.description || 'تغطية مستمرة للأحداث...'}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeSubTab === 'stats' && (
          <div className="space-y-10 py-4">
            {match.stats ? [
              { label: 'الاستحواذ', key: 'possession', suffix: '%' },
              { label: 'التسديدات', key: 'shots' },
              { label: 'على المرمى', key: 'shotsOnTarget' },
              { label: 'الركنيات', key: 'corners' },
              { label: 'الأخطاء', key: 'fouls' }
            ].map((stat, idx) => {
              const val1 = (match.stats as any)[stat.key][0];
              const val2 = (match.stats as any)[stat.key][1];
              const total = val1 + val2 || 1;
              return (
                <div key={idx} className="animate-in slide-in-from-right duration-500" style={{ animationDelay: `${idx * 100}ms` }}>
                  <div className="flex justify-between items-end mb-4 px-1">
                    <span className="text-2xl font-black text-white italic">{val1}{stat.suffix || ''}</span>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">{stat.label}</span>
                    <span className="text-2xl font-black text-white italic">{val2}{stat.suffix || ''}</span>
                  </div>
                  <div className="flex h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 ring-1 ring-white/5 shadow-inner">
                    <div 
                      className="bg-green-500 h-full rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(34,197,94,0.4)]" 
                      style={{ width: `${(val1 / total) * 100}%` }}
                    ></div>
                    <div className="bg-slate-700 h-full flex-1 rounded-full ml-1.5 opacity-40"></div>
                  </div>
                </div>
              );
            }) : (
              <div className="text-center py-20 bg-slate-900/30 rounded-[3rem] border border-white/5">
                 <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-2xl">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                 </div>
                 <p className="text-slate-400 text-sm font-black uppercase tracking-widest px-8">الإحصائيات المباشرة ستكون متاحة فور بدء اللقاء</p>
              </div>
            )}
          </div>
        )}

        {activeSubTab === 'stream' && (
          <div className="space-y-8">
            <div className="aspect-video bg-slate-900 rounded-[2.5rem] flex flex-col items-center justify-center relative overflow-hidden border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.6)] group">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30 pointer-events-none"></div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
              
              <div className="absolute top-6 right-6 flex items-center gap-3 glass px-4 py-2 rounded-full border-white/20 shadow-xl z-20">
                <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse shadow-[0_0_12px_rgba(220,38,38,1)]"></span>
                <span className="text-[11px] font-black text-white uppercase tracking-[0.2em]">LIVE 4K HDR</span>
              </div>
              
              <button className="w-24 h-24 bg-green-600 text-white rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(22,163,74,0.5)] hover:scale-110 active:scale-95 transition-all relative z-10 group/play ring-4 ring-green-500/20">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 ml-2 transition-transform group-hover/play:scale-110" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>
              
              <div className="mt-10 flex gap-4 relative z-10">
                {['Server 1', 'Server 2', 'Tactical'].map(srv => (
                  <button key={srv} className="px-5 py-2 glass hover:bg-green-600 hover:text-white transition-all rounded-xl text-[10px] font-black text-slate-300 uppercase tracking-widest border border-white/5 active:scale-90 shadow-lg">
                    {srv}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="glass p-6 rounded-[2rem] border border-green-500/20 relative overflow-hidden shadow-2xl">
              <div className="absolute -top-10 -left-10 w-24 h-24 bg-green-500/10 rounded-full blur-2xl"></div>
              <div className="flex items-center gap-4 mb-4">
                 <div className="w-10 h-10 bg-green-500/20 rounded-2xl flex items-center justify-center shadow-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                 </div>
                 <h4 className="font-black text-base text-green-500 uppercase tracking-widest italic">Live Streaming Guide</h4>
              </div>
              <p className="text-xs text-slate-400 leading-[1.8] font-bold text-right">
                تأكد من استخدام تطبيق <span className="text-white">Mohsen Score</span> الرسمي للحصول على أقل فترة تأخير ممكنة. البث يدعم جودات متعددة تتكيف تلقائياً مع سرعة اتصالك.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
