import React, { useState } from 'react';
import { Bookmark, ChevronRight, Heart, Music, Settings } from 'lucide-react';
import { SongRecommendation } from '../types';
import { AlbumArt } from './AlbumArt';

interface MyPageViewProps {
  songs: SongRecommendation[];
  savedSongIds: Array<number | string>;
  onSelectSong: (song: SongRecommendation) => void;
  onOpenAdd: () => void;
  onOpenFilterKeyword: (keyword: string) => void;
}

type MyTab = 'saved' | 'authored';

export const MyPageView: React.FC<MyPageViewProps> = ({
  songs,
  savedSongIds,
  onSelectSong,
  onOpenAdd,
  onOpenFilterKeyword,
}) => {
  const [activeTab, setActiveTab] = useState<MyTab>('saved');
  const [showProfileNotice, setShowProfileNotice] = useState(false);

  const savedSongs = songs.filter((song) =>
    savedSongIds.some((id) => String(id) === String(song.id))
  );
  const authoredSongs = songs.filter((song) =>
    song.curator_name.includes('감성튜너 민지')
  );

  const totalReceivedLikes = authoredSongs.reduce(
    (sum, s) => sum + (s.likes_count || 0),
    0
  );

  const rainySavedOrAuthoredCount = songs.filter(
    (s) =>
      s.keyword.includes('#비오는날') &&
      (savedSongIds.some((id) => String(id) === String(s.id)) ||
        s.curator_name.includes('감성튜너 민지'))
  ).length;
  const badgeTarget = 10;
  const remainingForBadge = Math.max(0, badgeTarget - Math.min(badgeTarget, rainySavedOrAuthoredCount + 4));
  const progressPercent = Math.min(100, Math.round(((badgeTarget - remainingForBadge) / badgeTarget) * 100));

  const moodCollections = [
    {
      title: '비 오는 날 아껴듣는 선곡',
      keyword: '#비오는날',
      songs: songs.filter((s) => s.keyword.includes('#비오는날')),
    },
    {
      title: '밤샘 작업용 집중 트랙',
      keyword: '#밤샘작업',
      songs: songs.filter((s) => s.keyword.includes('#밤샘작업')),
    },
    {
      title: '운동 텐션 폭발 플레이리스트',
      keyword: '#운동텐션',
      songs: songs.filter((s) => s.keyword.includes('#운동텐션')),
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10">
      {/* Profile Header Card */}
      <section className="rounded-3xl bg-gradient-to-br from-[#12172D] via-[#171E3B] to-[#202952] p-6 text-white flex items-center justify-between gap-4 shadow-md shadow-slate-900/10">
        <div className="space-y-2">
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
            감성튜너 민지
          </h1>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-indigo-100">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" aria-hidden="true" />
            <span>Lv.3 새벽 무드 큐레이터</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowProfileNotice((prev) => !prev)}
          className="min-h-[44px] min-w-[44px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          aria-label="프로필 설정 보기"
        >
          <Settings size={20} />
        </button>
      </section>

      {showProfileNotice && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 flex items-center justify-between gap-3 text-sm text-slate-600">
          <span>현재 큐레이터 닉네임 ‘감성튜너 민지’로 추천곡이 등록됩니다.</span>
          <button
            type="button"
            onClick={() => setShowProfileNotice(false)}
            className="text-xs font-semibold text-indigo-600 whitespace-nowrap cursor-pointer"
          >
            확인
          </button>
        </div>
      )}

      {/* Monthly Badge Progress */}
      <section className="bg-white rounded-3xl p-5 border border-slate-200/80 space-y-3 shadow-xs">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium text-slate-800">
            {remainingForBadge > 0
              ? `이달의 비오는날 스페셜 배지까지 ${remainingForBadge}곡 남았어요`
              : '이달의 비오는날 스페셜 배지를 달성했어요!'}
          </span>
          <span className="font-bold text-[#4F46E5] tabular-nums">{progressPercent}%</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-rose-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </section>

      {/* 3-Column Metrics */}
      <section className="bg-white rounded-3xl p-5 border border-slate-200/80 grid grid-cols-3 divide-x divide-slate-100 text-center shadow-xs">
        <div className="px-2 space-y-1">
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {savedSongs.length}
          </p>
          <p className="text-xs font-medium text-slate-500">저장한 곡</p>
        </div>
        <div className="px-2 space-y-1">
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {authoredSongs.length}
          </p>
          <p className="text-xs font-medium text-slate-500">등록한 추천곡</p>
        </div>
        <div className="px-2 space-y-1">
          <p className="text-2xl font-bold text-[#4F46E5] tabular-nums">
            {totalReceivedLikes.toLocaleString()}
          </p>
          <p className="text-xs font-medium text-slate-500">받은 공감</p>
        </div>
      </section>

      {/* Tabs */}
      <div className="grid grid-cols-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('saved')}
          className={`min-h-[48px] text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'saved'
              ? 'border-[#4F46E5] text-[#4F46E5]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          저장한 플레이리스트 ({savedSongs.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('authored')}
          className={`min-h-[48px] text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'authored'
              ? 'border-[#4F46E5] text-[#4F46E5]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          내가 등록한 추천곡 ({authoredSongs.length})
        </button>
      </div>

      {activeTab === 'saved' ? (
        <div className="space-y-5">
          {/* Saved Songs List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                내가 저장한 곡 목록
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                총 {savedSongs.length}곡
              </span>
            </div>

            {savedSongs.length === 0 ? (
              <div className="bg-white rounded-3xl p-7 border border-slate-200/80 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-800">
                  아직 저장한 곡이 없어요
                </p>
                <p className="text-xs text-slate-500">
                  곡 상세 화면에서 ‘내 플레이리스트에 저장하기’를 눌러 나만의 리스트를 채워보세요.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedSongs.map((song) => (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => onSelectSong(song)}
                    className="bg-white rounded-2xl p-3.5 border border-slate-200/80 hover:border-indigo-200 flex items-center gap-3.5 text-left transition-all cursor-pointer"
                  >
                    <AlbumArt color={song.cover_color} title={song.title} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {song.title}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {song.artist}
                      </p>
                      <p className="text-xs text-indigo-600 font-medium mt-0.5 tabular-nums">
                        {song.keyword} · 공감 {song.likes_count.toLocaleString()}
                      </p>
                    </div>
                    <Bookmark size={16} className="text-indigo-600 shrink-0" fill="currentColor" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Curated Mood Collections */}
          <div className="space-y-3 pt-1">
            <h2 className="text-base font-bold text-slate-900">
              무드별 큐레이션 폴더
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {moodCollections.map((col) => (
                <button
                  key={col.keyword}
                  type="button"
                  onClick={() => onOpenFilterKeyword(col.keyword)}
                  className="bg-white rounded-3xl p-4 border border-slate-200/80 hover:border-indigo-200 flex items-center justify-between gap-3 text-left transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <AlbumArt
                      color={col.songs[0]?.cover_color ?? '#1E2942'}
                      title={col.title}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {col.title}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                        {col.keyword} · {col.songs.length}곡
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {authoredSongs.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 border border-slate-200/80 text-center space-y-3">
              <Music size={28} className="mx-auto text-slate-400" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900">
                  등록한 추천곡이 아직 없어요
                </p>
                <p className="text-xs text-slate-500">
                  첫 번째 인생곡을 등록하고 다른 사람들과 감성을 나눠보세요.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAdd}
                className="px-4 py-2.5 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
              >
                + 추천 곡 등록하기
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {authoredSongs.map((song) => (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => onSelectSong(song)}
                  className="bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-indigo-200 flex items-start gap-3.5 text-left transition-all cursor-pointer"
                >
                  <AlbumArt color={song.cover_color} title={song.title} size="sm" />
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {song.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{song.artist}</p>
                    <p className="text-xs text-slate-600 line-clamp-1">
                      {song.recommend_reason}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-400 tabular-nums pt-0.5">
                      <span className="text-indigo-600 font-medium">{song.keyword}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Heart size={12} className="text-rose-500" fill="currentColor" />
                        {song.likes_count.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
