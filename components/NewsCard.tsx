
import React from 'react';
import { NewsArticle } from '../types';

interface Props {
  article: NewsArticle;
}

export const NewsCard: React.FC<Props> = ({ article }) => {
  return (
    <div className="glass rounded-2xl overflow-hidden mb-4 group cursor-pointer">
      <div className="relative h-48 overflow-hidden">
        <img 
          src={article.image} 
          alt={article.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
        />
        <div className="absolute top-2 right-2 bg-green-600 text-white text-[10px] px-2 py-1 rounded-full font-bold">
          {article.category}
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold mb-2 leading-tight line-clamp-2">{article.title}</h3>
        <p className="text-slate-400 text-sm mb-3 line-clamp-2 leading-relaxed">
          {article.summary}
        </p>
        <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium">
          <span>المصدر: محسن سكور</span>
          <span>{article.time}</span>
        </div>
      </div>
    </div>
  );
};
