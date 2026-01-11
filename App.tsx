
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { AppTab, Match, FavoriteItem, MatchStatus, NewsArticle } from './types';
import { getMatches, getSearchableFavorites, getMatchDetails, getNews } from './services/geminiService';
import { MatchCard } from './components/MatchCard';
import { MatchDetailsView } from './components/MatchDetailsView';
import { NewsCard } from './components/NewsCard';

const SplashScreen = React.memo(({ onComplete }: { onComplete: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2000); // Reduced splash time for smoothness
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center">
      <div className="flex flex-col items-center logo-pulse">
        <div className="w-24 h-24 bg-green-600 rounded-[2.5rem] flex items-center justify-center shadow-[0_0_50px_rgba(22,163,74,0.3)] mb-6">
          <span className="text-4xl font-black text-white italic">M</span>
        </div>
        <h1 className="text-3xl font-black tracking-tighter">
          <span className="text-white">MOHSEN</span>
          <span className="text-green-500">SCORE</span>
        </h1>
        <div className="mt-8 flex gap-1">
          <div className="w-1.5 h-1.5 bg-green-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-1.5 h-1.5 bg-green-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-1.5 h-1.5 bg-green-600 rounded-full animate-bounce"></div>
        </div>
      </div>
    </div>
  );
});

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [homeSubTab, setHomeSubTab] = useState<'general' | 'favorites'>('general');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isLiveOnly, setIsLiveOnly] = useState(false);
  const [matches, setMatches] = useState<Match[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [searchableFavs, setSearchableFavs] = useState<FavoriteItem[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(false);
  const [newsLoading, setNewsLoading] = useState(false);
  const [favSearchTerm, setFavSearchTerm] = useState('');

  const dateRange = useMemo(() => {
    const dates = [];
    for (let i = -7; i <= 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  }, []);

  const dateScrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('mohsen_favs');
    if (saved) setFavorites(JSON.parse(saved));
    getSearchableFavorites().then(setSearchableFavs);
  }, []);

  const fetchMatches = useCallback(async (date: string) => {
    setLoading(true);
    const m = await getMatches(date);
    setMatches(m);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchMatches(selectedDate);
  }, [selectedDate, fetchMatches]);

  const fetchNews = useCallback(async () => {
    setNewsLoading(true);
    const n = await getNews();
    setNews(n);
    setNewsLoading(false);
  }, []);

  useEffect(() => {
    if (activeTab === 'news' && news.length === 0) {
      fetchNews();
    }
  }, [activeTab, news.length, fetchNews]);

  useEffect(() => {
    if (dateScrollerRef.current) {
      const selectedEl = dateScrollerRef.current.querySelector('[data-selected="true"]');
      if (selectedEl) {
        selectedEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [selectedDate, showSplash]);

  const toggleFavorite = useCallback((item: FavoriteItem) => {
    setFavorites(prev => {
      const exists = prev.find(f => f.id === item.id);
      const newFavs = exists ? prev.filter(f => f.id !== item.id) : [...prev, item];
      localStorage.setItem('mohsen_favs', JSON.stringify(newFavs));
      return newFavs;
    });
  }, []);

  const filteredMatches = useMemo(() => {
    let result = matches;
    if (isLiveOnly) {
      result = result.filter(m => m.status === MatchStatus.LIVE);
    }
    if (homeSubTab === 'favorites' && favorites.length > 0) {
      const favNames = favorites.map(f => f.name.toLowerCase());
      result = result.filter(m => 
        favNames.includes(m.homeTeam.toLowerCase()) || 
        favNames.includes(m.awayTeam.toLowerCase()) || 
        favNames.includes(m.league.toLowerCase())
      );
    }
    return result;
  }, [matches, isLiveOnly, homeSubTab, favorites]);

  const filteredSearchableFavs = useMemo(() => {
    return searchableFavs.filter(f => 
      f.name.toLowerCase().includes(favSearchTerm.toLowerCase())
    );
  }, [searchableFavs, favSearchTerm]);

  const handleMatchClick = useCallback(async (match: Match) => {
    setSelectedMatch({ ...match });
    const details = await getMatchDetails(match);
    setSelectedMatch(details);
  }, []);

  const formatDateLabel = useCallback((dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    if (dateStr === today) return 'اليوم';
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('ar-EG', { weekday: 'short', day: 'numeric' }).format(date);
  }, []);

  if (showSplash) return <SplashScreen onComplete={() => setShowSplash(false)} />;
  if (selectedMatch) return <MatchDetailsView match={selectedMatch} onBack={() => setSelectedMatch(null)} />;

  const renderHome = () => (
    <div className="flex flex-col min-h-screen">
      <header className="glass sticky top-0 z-50 pt-4 px-4 pb-2 border-b border-white/5">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center font-black text-white italic">M</div>
             <h1 className="text-xl font-black">Mohsen <span className="text-green-500">Score</span></h1>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setIsLiveOnly(!isLiveOnly)}
              className={`px-3 py-1 rounded-full text-[10px] font-black transition-all border ${isLiveOnly ? 'bg-red-600 border-red-600 text-white shadow-lg shadow-red-600/30' : 'glass border-white/10 text-slate-400'}`}
            >
              LIVE
            </button>
            <button 
              onClick={() => {
                 const input = document.createElement('input');
                 input.type = 'date';
                 input.onchange = (e) => setSelectedDate((e.target as HTMLInputElement).value);
                 input.click();
              }}
              className="p-2 glass rounded-full text-slate-300 border border-white/10 hover:bg-white/5 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
          </div>
        </div>

        <div 
          ref={dateScrollerRef}
          className="flex gap-3 overflow-x-auto no-scrollbar pb-2 pt-1 px-1 scroll-smooth"
        >
          {dateRange.map(date => (
            <button
              key={date}
              data-selected={date === selectedDate}
              onClick={() => setSelectedDate(date)}
              className={`flex flex-col items-center min-w-[70px] py-2 rounded-2xl transition-all border ${
                date === selectedDate 
                ? 'bg-green-600 border-green-500 shadow-lg shadow-green-600/20 text-white' 
                : 'glass border-white/5 text-slate-500'
              }`}
            >
              <span className="text-[10px] font-bold opacity-70 mb-0.5">{date.split('-')[2]}</span>
              <span className="text-[11px] font-black whitespace-nowrap">{formatDateLabel(date)}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="p-4 pb-24">
        <div className="flex bg-slate-900/50 rounded-2xl p-1 mb-6 border border-white/5">
          <button 
            onClick={() => setHomeSubTab('general')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${homeSubTab === 'general' ? 'bg-slate-800 text-white shadow-inner' : 'text-slate-500'}`}
          >
            نتائج عامة
          </button>
          <button 
            onClick={() => setHomeSubTab('favorites')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${homeSubTab === 'favorites' ? 'bg-slate-800 text-white shadow-inner' : 'text-slate-500'}`}
          >
            مفضلتي
          </button>
        </div>

        <section className="space-y-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <div key={i} className="w-full h-32 glass rounded-2xl animate-pulse bg-white/5"></div>)
          ) : (
            <>
              {filteredMatches.length > 0 ? (
                filteredMatches.map(m => (
                  <MatchCard key={m.id} match={m} onClick={() => handleMatchClick(m)} />
                ))
              ) : (
                <div className="text-center py-20 flex flex-col items-center justify-center animate-in fade-in duration-700">
                  <div className="w-16 h-16 rounded-full glass flex items-center justify-center mb-4 opacity-20">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                     </svg>
                  </div>
                  <p className="text-sm font-bold text-slate-500">لا توجد مباريات متاحة حالياً</p>
                  {homeSubTab === 'favorites' && favorites.length === 0 && (
                    <button onClick={() => setActiveTab('favorites')} className="mt-4 px-6 py-2 bg-green-600 rounded-full text-xs font-bold shadow-lg">أضف فرقك المفضلة</button>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );

  const renderFavoritesSelection = () => (
    <div className="p-4 pb-24 text-right animate-in fade-in duration-500">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-black">تخصيص المفضلة</h1>
        <div className="w-10 h-10 rounded-full glass flex items-center justify-center text-green-500">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
           </svg>
        </div>
      </header>

      <div className="relative mb-8">
        <input 
          type="text" 
          placeholder="ابحث عن نادٍ، لاعب أو دوري..." 
          value={favSearchTerm}
          onChange={(e) => setFavSearchTerm(e.target.value)}
          className="w-full glass bg-slate-900/50 rounded-2xl py-4 pr-12 pl-4 text-sm font-bold border border-white/5 focus:border-green-500/50 focus:outline-none transition-all"
        />
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute top-4 right-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      
      <div className="space-y-8">
        {['team', 'player', 'league'].map(type => {
          const itemsOfType = filteredSearchableFavs.filter(f => f.type === type);
          if (itemsOfType.length === 0) return null;

          return (
            <div key={type} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-4 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.4)]"></div>
                <h2 className="text-lg font-black">
                  {type === 'team' ? 'الأندية' : type === 'player' ? 'اللاعبون' : 'البطولات'}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {itemsOfType.map(item => {
                  const isFav = favorites.some(f => f.id === item.id);
                  return (
                    <div key={item.id} className="glass p-4 rounded-2xl flex justify-between items-center border border-white/5 hover:border-white/10 transition-colors group">
                      <button 
                        onClick={() => toggleFavorite(item)}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isFav ? 'bg-yellow-500 text-slate-950 shadow-lg shadow-yellow-500/20 scale-110' : 'bg-slate-800 text-slate-500 hover:text-white'}`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill={isFav ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.54 1.118l-3.976-2.888a1 1 0 00-1.175 0l-3.976 2.888c-.784.57-1.838-.197-1.539-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                        </svg>
                      </button>
                      <div className="flex items-center gap-4">
                        <span className="font-bold text-sm">{item.name}</span>
                        <div className="w-12 h-12 rounded-xl bg-white p-2 flex items-center justify-center shadow-sm overflow-hidden">
                          <img src={item.logo} className="w-full h-full object-contain group-hover:scale-110 transition-transform" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {filteredSearchableFavs.length === 0 && (
          <div className="text-center py-20 text-slate-500 font-bold">لا توجد نتائج مطابقة</div>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-950 relative shadow-2xl selection:bg-green-500/30">
      <main className="min-h-screen transition-all duration-300">
        {activeTab === 'home' && renderHome()}
        {activeTab === 'news' && (
          <div className="p-4 pb-24 text-right animate-in fade-in duration-500">
            <h1 className="text-2xl font-black mb-6">أحدث الأخبار</h1>
            {newsLoading ? (
               Array.from({ length: 3 }).map((_, i) => <div key={i} className="w-full h-64 glass rounded-2xl mb-4 animate-pulse bg-white/5"></div>)
            ) : (
               <div className="space-y-4">
                 {news.map(article => <NewsCard key={article.id} article={article} />)}
               </div>
            )}
          </div>
        )}
        {activeTab === 'favorites' && renderFavoritesSelection()}
        {activeTab === 'settings' && (
          <div className="p-4 pb-24 text-right animate-in fade-in duration-500">
            <h1 className="text-2xl font-black mb-8">الإعدادات</h1>
            <div className="glass rounded-3xl overflow-hidden divide-y divide-white/5">
              <div className="p-5 flex justify-between items-center hover:bg-white/5 transition-colors">
                <span className="font-bold">اللغة</span>
                <span className="text-slate-500 text-sm">العربية</span>
              </div>
              <div className="p-5 flex justify-between items-center hover:bg-white/5 transition-colors">
                <span className="font-bold">التنبيهات</span>
                <div className="w-12 h-6 bg-green-600 rounded-full relative cursor-pointer">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                </div>
              </div>
              <div className="p-5 flex justify-between items-center text-red-500 font-bold cursor-pointer hover:bg-red-500/10 transition-colors" onClick={() => { if(confirm('هل تريد مسح كافة البيانات؟')){ localStorage.clear(); location.reload(); }}}>
                 <span>إعادة ضبط المصنع</span>
              </div>
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto h-20 glass border-t border-white/5 flex justify-around items-center px-4 z-40 rounded-t-3xl">
        {[
          { id: 'home', label: 'المباريات', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3' },
          { id: 'news', label: 'الأخبار', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1' },
          { id: 'favorites', label: 'مفضلتي', icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682' },
          { id: 'settings', label: 'الإعدادات', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0' }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as AppTab)}
            className={`flex flex-col items-center gap-1 transition-all ${activeTab === tab.id ? 'text-green-500 scale-110' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill={activeTab === tab.id ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
            </svg>
            <span className="text-[10px] font-black">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
