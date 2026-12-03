import React, { useState } from 'react';
import {
  Car,
  Cloud,
  CloudRain,
  Coffee,
  Headphones,
  Laptop,
  Moon,
  Radio,
  Zap,
} from 'lucide-react';

interface OnboardingViewProps {
  onApplyMoods: (selectedMoods: string[]) => void;
  onSkip: () => void;
}

const MOOD_OPTIONS = [
  { tag: '#비오는날', icon: CloudRain },
  { tag: '#밤샘작업', icon: Laptop },
  { tag: '#새벽감성', icon: Moon },
  { tag: '#운동텐션', icon: Zap },
  { tag: '#퇴근길위로', icon: Headphones },
  { tag: '#주말브런치', icon: Coffee },
  { tag: '#한강드라이브', icon: Car },
  { tag: '#아무생각없이', icon: Cloud },
];

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  onApplyMoods,
  onSkip,
}) => {
  const [selected, setSelected] = useState<string[]>([
    '#비오는날',
    '#밤샘작업',
    '#새벽감성',
  ]);

  const toggleMood = (tag: string) => {
    setSelected((prev) => {
      if (prev.includes(tag)) {
        return prev.filter((item) => item !== tag);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), tag];
      }
      return [...prev, tag];
    });
  };

  return (
    <div className="max-w-3xl mx-auto pb-8 space-y-7">
      {/* Top Bar */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-full bg-[#12172D] text-white flex items-center justify-center shrink-0">
            <Radio size={18} />
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-slate-900">
            MoodTuning
          </span>
        </div>
        <button
          type="button"
          onClick={onSkip}
          className="min-h-[44px] px-3 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
        >
          건너뛰기
        </button>
      </div>

      {/* Dark Frequency Tuning Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#12172D] via-[#171E3B] to-[#212A54] p-6 text-white flex items-center justify-between gap-4 shadow-md shadow-slate-900/10">
        <div className="space-y-1">
          <p className="text-xs font-medium text-indigo-200">오늘의 무드 튜닝</p>
          <p className="text-lg font-bold tracking-tight">
            감정에 주파수를 맞추는 중
          </p>
        </div>
        <div className="flex items-center gap-1.5 h-10 shrink-0" aria-hidden="true">
          {[14, 24, 34, 20, 38, 28, 36, 18, 28, 16].map((h, i) => (
            <span
              key={i}
              className={`w-1 rounded-full ${
                i === 4 || i === 7 ? 'bg-rose-400' : 'bg-indigo-400/90'
              }`}
              style={{ height: `${h}px` }}
            />
          ))}
        </div>
      </div>

      {/* Headline */}
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
          지금, 어떤 공기 속에 계신가요?
        </h1>
        <p className="text-sm sm:text-base text-slate-500 leading-relaxed">
          상황과 감정을 고르면 그 장면에 딱 맞는 인생곡을 찾아드려요. (최대 3개 선택)
        </p>
      </div>

      {/* Mood Selection Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {MOOD_OPTIONS.map(({ tag, icon: Icon }) => {
          const isSelected = selected.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() => toggleMood(tag)}
              className={`min-h-[54px] px-4 py-3 rounded-2xl text-sm font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#4F46E5] text-white shadow-md shadow-indigo-500/20'
                  : 'bg-white text-slate-700 border border-slate-200/80 hover:border-indigo-200 hover:bg-slate-50'
              }`}
            >
              <Icon
                size={18}
                className={isSelected ? 'text-white shrink-0' : 'text-slate-400 shrink-0'}
              />
              <span className="truncate">{tag}</span>
            </button>
          );
        })}
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pt-4">
        <button
          type="button"
          onClick={() => onApplyMoods(selected)}
          className="w-full h-14 rounded-2xl bg-[#4F46E5] hover:bg-indigo-700 text-white font-semibold text-base shadow-lg shadow-indigo-500/20 active:scale-[0.99] transition-all cursor-pointer"
        >
          {selected.length > 0
            ? `선택한 ${selected.length}개 무드로 맞춤 선곡 보기`
            : '전체 맞춤 선곡 보기'}
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="w-full h-13 rounded-2xl bg-white border border-slate-200/90 hover:bg-slate-50 text-slate-700 font-medium text-sm transition-colors cursor-pointer"
        >
          로그인 없이 빠른 시작 · 일단 둘러보기
        </button>
      </div>
    </div>
  );
};
