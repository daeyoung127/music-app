import React, { useEffect, useState } from 'react';
import {
  Bell,
  Bookmark,
  ChevronRight,
  Heart,
  Radio,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { SongRecommendation } from '../types';
import { AlbumArt } from './AlbumArt';

interface HomeFeedViewProps {
  songs: SongRecommendation[];
  loading: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeKeyword: string;
  onKeywordChange: (keyword: string) => void;
  savedSongIds: Array<number | string>;
  likedSongIds: Array<number | string>;
  onSelectSong: (song: SongRecommendation) => void;
  onToggleLike: (song: SongRecommendation) => void;
  onToggleSave: (song: SongRecommendation) => void;
  onOpenOnboarding: () => void;
  onOpenAdd: () => void;
}

const DEFAULT_FILTER_CHIPS = [
  { keyword: '전체', label: '전체' },
  { keyword: '#비오는날', label: '#비오는날 1.4만' },
  { keyword: '#밤샘작업', label: '#밤샘작업 9.8천' },
  { keyword: '#운동텐션', label: '#운동텐션 7.2천' },
];

export const HomeFeedView: React.FC<HomeFeedViewProps> = ({
  songs,
  loading,
  searchQuery,
  onSearchChange,
  activeKeyword,
  onKeywordChange,
  savedSongIds,
  likedSongIds,
  onSelectSong,
  onToggleLike,
  onToggleSave,
  onOpenOnboarding,
  onOpenAdd,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(3 * 3600 + 42 * 60 + 10);
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 3 * 3600 + 42 * 60 + 10));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const formatCountdown = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600)
      .toString()
      .padStart(2, '0');
    const mins = Math.floor((totalSeconds % 3600) / 60)
      .toString()
      .padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  // Show active custom tag in chips if selected from Onboarding
  const hasActiveInDefaults = DEFAULT_FILTER_CHIPS.some(
    (chip) => chip.keyword.toLowerCase() === activeKeyword.toLowerCase()
  );
  const filterChips = hasActiveInDefaults
    ? DEFAULT_FILTER_CHIPS
    : [...DEFAULT_FILTER_CHIPS, { keyword: activeKeyword, label: activeKeyword }];

  const filteredSongs = songs.filter((song) => {
    const matchesKeyword =
      activeKeyword === '전체' ||
      song.keyword.toLowerCase().includes(activeKeyword.toLowerCase());

    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      query === '' ||
      song.keyword.toLowerCase().includes(query) ||
      song.title.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query);

    return matchesKeyword && matchesQuery;
  });

  const featuredLiveSong =
    songs.find((s) => s.keyword.includes('#비오는날')) || songs[0];

  return (
    <div className="space-y-6 pb-8">
      {/* Mobile Compact Header */}
      <header className="flex items-center justify-between gap-4 pt-1 lg:hidden">
        <button
          type="button"
          onClick={onOpenOnboarding}
          className="flex items-center gap-2.5 text-left group min-h-[44px]"
          aria-label="오늘의 무드 튜닝 열기"
        >
          <span className="w-9 h-9 rounded-full bg-[#12172D] text-white flex items-center justify-center shrink-0">
            <Radio size={18} />
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap">
            MoodTuning
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="min-h-[44px] px-3 rounded-xl text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <SlidersHorizontal size={15} />
            <span>무드 튜닝</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNotice((prev) => !prev)}
            className="min-h-[44px] min-w-[44px] rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
            aria-label="알림 보기"
          >
            <Bell size={18} />
          </button>
        </div>
      </header>

      {/* Desktop Section Header */}
      <div className="hidden lg:flex items-center justify-between gap-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            지금 감정에 주파수를 맞춘 선곡
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            상황과 무드 키워드로 실시간 추천곡을 탐색하고 나만의 인생곡을 공유하세요.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <SlidersHorizontal size={16} />
            <span>오늘의 무드 재설정</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNotice((prev) => !prev)}
            className="min-h-[42px] min-w-[42px] rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
            aria-label="최근 추천 알림"
          >
            <Bell size={18} />
          </button>
        </div>
      </div>

      {/* Interactive Notification Drawer */}
      {showNotice && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-sm">
          <div className="text-sm text-slate-700">
            <span className="font-semibold text-indigo-600">실시간 업데이트</span>
            <span className="mx-2 text-slate-300">·</span>
            <span>방금 새로운 #비오는날 추천곡과 공감 활동이 반영되었습니다.</span>
          </div>
          <button
            type="button"
            onClick={() => setShowNotice(false)}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="알림 닫기"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="지금 상황이나 감정을 검색해 보세요 (예: #밤샘작업)"
          aria-label="상황이나 감정 키워드, 곡 제목, 아티스트 검색"
          className="w-full h-12 pl-11 pr-11 rounded-2xl bg-white border border-slate-200/80 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition-all shadow-xs"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="검색어 지우기"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Mood Keyword Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {filterChips.map((chip) => {
          const isActive =
            activeKeyword.toLowerCase() === chip.keyword.toLowerCase();
          return (
            <button
              key={chip.keyword}
              type="button"
              onClick={() => onKeywordChange(chip.keyword)}
              className={`min-h-[40px] px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/25'
                  : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Live Midnight Playlist Banner */}
      <button
        type="button"
        onClick={() => {
          if (featuredLiveSong) {
            onSelectSong(featuredLiveSong);
          } else {
            onKeywordChange('#비오는날');
          }
        }}
        className="w-full text-left rounded-3xl bg-gradient-to-br from-[#12172D] via-[#171E3B] to-[#1F274D] p-5 sm:p-6 text-white shadow-md shadow-slate-900/10 hover:brightness-105 transition-all flex items-center justify-between gap-4 cursor-pointer"
      >
        <div className="space-y-1.5 min-w-0">
          <div className="text-xs font-semibold text-rose-400 tracking-wide">
            LIVE · 자정 마감
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
            비 오는 목요일 밤 한정 플레이리스트
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 tabular-nums">
            892명 동시 감상 중 · 남은 시간 {formatCountdown(secondsLeft)}
          </p>
        </div>
        <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
          <ChevronRight size={20} className="text-white/90" />
        </span>
      </button>

      {/* Feed List Header */}
      <div className="flex items-center justify-between pt-1">
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          {activeKeyword === '전체'
            ? '실시간 무드 추천 선곡'
            : `${activeKeyword} 추천 선곡`}
        </h3>
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          최신순 · {filteredSongs.length}곡
        </span>
      </div>

      {/* Song Cards Feed */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="bg-white rounded-2xl p-4 border border-slate-200/70 flex items-center gap-4 animate-pulse"
            >
              <div className="w-20 h-20 rounded-2xl bg-slate-200 shrink-0" />
              <div className="flex-1 space-y-2.5">
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/3" />
                <div className="h-3 bg-slate-100 rounded w-5/6" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredSongs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 text-center space-y-4">
          <div className="space-y-1">
            <p className="text-base font-semibold text-slate-900">
              찾으시는 조건의 추천곡이 아직 없어요
            </p>
            <p className="text-sm text-slate-500">
              다른 키워드를 검색하거나 이 분위기에 어울리는 첫 번째 곡을 추천해 보세요.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onKeywordChange('전체');
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              전체 추천곡 보기
            </button>
            <button
              type="button"
              onClick={onOpenAdd}
              className="px-4 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap"
            >
              + 추천 곡 등록하기
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSongs.map((song) => {
            const isLiked = likedSongIds.some((id) => String(id) === String(song.id));
            const isSaved = savedSongIds.some((id) => String(id) === String(song.id));

            return (
              <article
                key={song.id}
                className="bg-white rounded-2xl p-4 border border-slate-200/70 hover:border-indigo-200 hover:shadow-md hover:shadow-slate-900/5 transition-all flex items-start gap-4"
              >
                <button
                  type="button"
                  onClick={() => onSelectSong(song)}
                  className="flex items-start gap-4 flex-1 min-w-0 text-left cursor-pointer"
                >
                  <AlbumArt color={song.cover_color} title={song.title} size="md" />
                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="text-[15px] font-bold text-slate-900 leading-snug line-clamp-2">
                      {song.title}
                    </h4>
                    <p className="text-xs font-medium text-slate-500 truncate">
                      {song.artist}
                    </p>
                    <p className="text-[13px] text-slate-600 line-clamp-2 leading-relaxed pt-0.5">
                      {song.recommend_reason}
                    </p>
                    <div className="pt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-400 tabular-nums">
                      <span className="font-medium text-indigo-600">{song.keyword}</span>
                      <span aria-hidden="true">·</span>
                      <span>{song.badge_text}</span>
                      <span aria-hidden="true">·</span>
                      <span>공감 {song.likes_count.toLocaleString()}</span>
                    </div>
                  </div>
                </button>

                <div className="flex flex-col items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleLike(song)}
                    className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      isLiked
                        ? 'text-rose-500 bg-rose-50/70'
                        : 'text-slate-400 hover:text-rose-500 hover:bg-slate-50'
                    }`}
                    aria-label={`${song.title} 공감하기`}
                  >
                    <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSave(song)}
                    className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      isSaved
                        ? 'text-indigo-600 bg-indigo-50/80'
                        : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-50'
                    }`}
                    aria-label={`${song.title} 저장하기`}
                  >
                    <Bookmark size={20} fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
