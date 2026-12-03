import React, { useState } from 'react';
import { Heart, MessageSquarePlus, Plus, Send, X } from 'lucide-react';
import { SongRecommendation, TalkThread } from '../types';
import { AlbumArt } from './AlbumArt';

interface LiveTalkViewProps {
  threads: TalkThread[];
  songs: SongRecommendation[];
  onCreateThread: (question: string, tags: string[]) => void;
  onEmpathizeThread: (threadId: string) => void;
  onSelectSongById: (songId: number | string) => void;
  onRecommendForTag: (tag: string) => void;
}

type TalkFilter = 'all' | 'waiting' | 'popular';

export const LiveTalkView: React.FC<LiveTalkViewProps> = ({
  threads,
  songs,
  onCreateThread,
  onEmpathizeThread,
  onSelectSongById,
  onRecommendForTag,
}) => {
  const [filter, setFilter] = useState<TalkFilter>('all');
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [tagInput, setTagInput] = useState('#퇴근길');
  const [expandedThreadIds, setExpandedThreadIds] = useState<string[]>([]);

  const filteredThreads = threads.filter((thread) => {
    if (filter === 'waiting') return thread.replyCount === 0;
    if (filter === 'popular') return thread.replyCount >= 4 || (thread.empathyCount ?? 0) > 10;
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;
    const formattedTag = tagInput.trim().startsWith('#')
      ? tagInput.trim()
      : `#${tagInput.trim() || '지금감정'}`;
    onCreateThread(trimmed, [formattedTag, '#실시간선곡']);
    setQuestion('');
    setIsComposerOpen(false);
  };

  const toggleExpanded = (id: string) => {
    setExpandedThreadIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-8">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 pt-1">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          실시간 감성 토크
        </h1>
        <button
          type="button"
          onClick={() => setIsComposerOpen((prev) => !prev)}
          className="min-h-[42px] px-4 py-2 rounded-full bg-[#12172D] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus size={16} />
          <span>선곡 요청하기</span>
        </button>
      </header>

      {/* Prompt Banner */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 flex items-center justify-between gap-4 shadow-xs">
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          생각보다 많은 분들이 사소한 일상 순간의 노래를 찾고 있어요
        </p>
        <button
          type="button"
          onClick={() => setIsComposerOpen(true)}
          className="text-xs sm:text-sm font-semibold text-[#4F46E5] hover:text-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
        >
          나도 물어보기
        </button>
      </div>

      {/* Request Composer Drawer */}
      {isComposerOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-5 border border-indigo-200 shadow-sm space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <MessageSquarePlus size={17} className="text-indigo-600" />
              <span>지금 내 상황에 맞는 노래 물어보기</span>
            </span>
            <button
              type="button"
              onClick={() => setIsComposerOpen(false)}
              className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100"
              aria-label="작성 창 닫기"
            >
              <X size={16} />
            </button>
          </div>
          <textarea
            rows={2}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="예: 비 오는 밤 산책하면서 듣기 좋은 잔잔한 어쿠스틱 곡 추천해 주세요!"
            className="w-full rounded-2xl bg-slate-50 border border-slate-200/80 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="#상황태그"
              className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-medium text-indigo-600 focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[40px] px-4 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Send size={14} />
              <span>토크에 올리기</span>
            </button>
          </div>
        </form>
      )}

      {/* Segmented Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            filter === 'all'
              ? 'bg-[#12172D] text-white'
              : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
          }`}
        >
          전체 실시간
        </button>
        <button
          type="button"
          onClick={() => setFilter('waiting')}
          className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            filter === 'waiting'
              ? 'bg-[#12172D] text-white'
              : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
          }`}
        >
          첫 답변 기다리는 중
        </button>
        <button
          type="button"
          onClick={() => setFilter('popular')}
          className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            filter === 'popular'
              ? 'bg-[#12172D] text-white'
              : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
          }`}
        >
          인기 토크
        </button>
      </div>

      {/* Talk Feed Cards */}
      <div className="space-y-4">
        {filteredThreads.map((thread) => {
          const matchedSong = thread.featuredSongId
            ? songs.find((s) => String(s.id) === String(thread.featuredSongId))
            : undefined;
          const isExpanded = expandedThreadIds.includes(thread.id);

          return (
            <article
              key={thread.id}
              className="bg-white rounded-3xl p-5 border border-slate-200/80 space-y-3.5 shadow-xs"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {thread.isFirstBonus ? (
                  <span className="px-3 py-1 rounded-full bg-rose-500 text-white font-semibold">
                    {thread.timeAgo} · 첫 번째 추천자 포인트 2배
                  </span>
                ) : (
                  <span className="text-slate-400 font-medium tabular-nums">
                    {thread.timeAgo} · 답변 {thread.replyCount}개
                  </span>
                )}
              </div>

              <h2 className="text-base font-bold text-slate-900 leading-snug">
                {thread.question}
              </h2>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                {thread.tags.map((tag) => (
                  <span key={tag} className="font-medium text-slate-500">
                    {tag}
                  </span>
                ))}
              </div>

              {thread.featuredSongTitle ? (
                <div className="space-y-2.5 pt-1">
                  <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (thread.featuredSongId) {
                          onSelectSongById(thread.featuredSongId);
                        }
                      }}
                      className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
                    >
                      <AlbumArt
                        color={matchedSong?.cover_color ?? '#2C3E50'}
                        title={thread.featuredSongTitle}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {thread.featuredSongTitle}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {thread.featuredSongArtist}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onEmpathizeThread(thread.id)}
                      className="px-3 py-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums transition-colors cursor-pointer"
                    >
                      <Heart size={13} fill="currentColor" />
                      <span>이 곡 딱이에요! {thread.empathyCount ?? 0}명 공감</span>
                    </button>
                  </div>

                  {thread.replyCount > 1 && (
                    <button
                      type="button"
                      onClick={() => toggleExpanded(thread.id)}
                      className="text-xs font-semibold text-[#4F46E5] hover:text-indigo-700 cursor-pointer"
                    >
                      {isExpanded
                        ? '답변 접기'
                        : `답변 ${thread.replyCount - 1}개 더보기`}
                    </button>
                  )}

                  {isExpanded && (
                    <div className="pt-1 space-y-2 text-xs text-slate-600 border-t border-slate-100">
                      <p className="pt-2">
                        <span className="font-semibold text-slate-800">새벽수집가</span>
                        <span className="mx-1.5 text-slate-300">·</span>
                        비 오는 날 이어폰 끼고 들으면 분위기 최고예요.
                      </p>
                      <p>
                        <span className="font-semibold text-slate-800">감성튜너 민지</span>
                        <span className="mx-1.5 text-slate-300">·</span>
                        저도 방금 플레이리스트에 바로 담았습니다!
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onRecommendForTag(thread.tags[0] || '#비오는날')}
                  className="w-full min-h-[44px] rounded-2xl border border-indigo-200 hover:bg-indigo-50/70 text-[#4F46E5] text-sm font-semibold transition-colors cursor-pointer"
                >
                  첫 번째 인생곡 추천하기
                </button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
