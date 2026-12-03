import React from 'react';
import { Compass, Home, MessageSquare, Plus, Radio, User } from 'lucide-react';
import { AppScreen } from '../types';

interface DesktopTopBarProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

export const DesktopTopBar: React.FC<DesktopTopBarProps> = ({
  currentScreen,
  onNavigate,
}) => {
  const navItems: Array<{ id: AppScreen; label: string }> = [
    { id: 'home', label: '홈 피드' },
    { id: 'onboarding', label: '무드 탐색' },
    { id: 'talk', label: '감성 토크' },
    { id: 'my', label: '마이페이지' },
  ];

  return (
    <header className="hidden lg:block sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-full bg-[#12172D] text-white flex items-center justify-center shrink-0">
            <Radio size={18} />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900">
            MoodTuning
          </span>
        </button>

        <nav className="flex items-center gap-7" aria-label="주 메뉴">
          {navItems.map((item) => {
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`text-sm font-semibold whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#4F46E5] border-[#4F46E5]'
                    : 'text-slate-600 border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => onNavigate('add')}
          className="px-4 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm shadow-indigo-500/20 transition-colors cursor-pointer"
        >
          <Plus size={16} />
          <span>추천 곡 등록</span>
        </button>
      </div>
    </header>
  );
};

interface MobileBottomNavProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentScreen,
  onNavigate,
}) => {
  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 pb-1"
      aria-label="하단 탭 내비게이션"
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 items-center h-16">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[48px] cursor-pointer ${
            currentScreen === 'home' ? 'text-[#4F46E5]' : 'text-slate-500'
          }`}
        >
          <Home size={20} strokeWidth={currentScreen === 'home' ? 2.4 : 1.9} />
          <span className="text-[11px] font-semibold">홈</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('onboarding')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[48px] cursor-pointer ${
            currentScreen === 'onboarding' ? 'text-[#4F46E5]' : 'text-slate-500'
          }`}
        >
          <Compass size={20} strokeWidth={currentScreen === 'onboarding' ? 2.4 : 1.9} />
          <span className="text-[11px] font-semibold">탐색</span>
        </button>

        <div className="flex flex-col items-center justify-center -mt-4">
          <button
            type="button"
            onClick={() => onNavigate('add')}
            className="w-12 h-12 rounded-full bg-gradient-to-br from-[#6366F1] to-[#4F46E5] text-white shadow-lg shadow-indigo-500/35 flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            aria-label="추천 곡 등록"
          >
            <Plus size={24} />
          </button>
          <span
            className={`text-[11px] font-semibold mt-1 ${
              currentScreen === 'add' ? 'text-[#4F46E5]' : 'text-slate-500'
            }`}
          >
            등록
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('talk')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[48px] cursor-pointer relative ${
            currentScreen === 'talk' ? 'text-[#4F46E5]' : 'text-slate-500'
          }`}
        >
          <MessageSquare size={20} strokeWidth={currentScreen === 'talk' ? 2.4 : 1.9} />
          <span className="text-[11px] font-semibold">토크</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('my')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[48px] cursor-pointer ${
            currentScreen === 'my' ? 'text-[#4F46E5]' : 'text-slate-500'
          }`}
        >
          <User size={20} strokeWidth={currentScreen === 'my' ? 2.4 : 1.9} />
          <span className="text-[11px] font-semibold">마이</span>
        </button>
      </div>
    </nav>
  );
};
