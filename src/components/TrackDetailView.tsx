import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  Disc,
  Heart,
  Headphones,
  Pause,
  Play,
  Radio,
  Share2,
} from 'lucide-react';
import { SongRecommendation } from '../types';
import { AlbumArt } from './AlbumArt';

interface TrackDetailViewProps {
  song: SongRecommendation;
  isLiked: boolean;
  isSaved: boolean;
  isUpdating: boolean;
  onBack: () => void;
  onLike: (song: SongRecommendation) => Promise<void>;
  onSaveToPlaylist: (song: SongRecommendation) => Promise<void>;
  onNotify: (message: string) => void;
}

const STREAMING_PLATFORMS = [
  { id: 'spotify', name: 'Spotify', icon: Radio },
  { id: 'apple', name: 'Apple', icon: Headphones },
  { id: 'youtube', name: 'YouTube', icon: Play },
  { id: 'melon', name: 'Melon', icon: Disc },
];

export const TrackDetailView: React.FC<TrackDetailViewProps> = ({
  song,
  isLiked,
  isSaved,
  isUpdating,
  onBack,
  onLike,
  onSaveToPlaylist,
  onNotify,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(12);
  const [copied, setCopied] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    setElapsedSeconds(12);
    return () => {
      if (oscRef.current) {
        try {
          oscRef.current.stop();
        } catch {
          // ignore
        }
        oscRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [song.id]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        if (prev >= 30) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const togglePreview = () => {
    if (isPlaying) {
      if (oscRef.current) {
        try {
          oscRef.current.stop();
        } catch {
          // ignore
        }
        oscRef.current = null;
      }
      setIsPlaying(false);
      return;
    }

    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioContextClass();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        gain.gain.setValueAtTime(0.015, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        oscRef.current = osc;
      }
    } catch {
      // Fallback to visual timer only if audio context is blocked
    }
    setIsPlaying(true);
  };

  const handleShare = async () => {
    const shareText = `[MoodTuning] ${song.keyword} 추천곡 - ${song.title} (${song.artist})`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
      setCopied(true);
      onNotify('추천 곡 정보가 클립보드에 복사되었어요.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify(`${song.title} 추천 링크를 준비했어요.`);
    }
  };

  const handleOpenPlatform = (platformName: string) => {
    onNotify(`${platformName}에서 '${song.title}' 검색 화면으로 연결할 수 있어요.`);
  };

  const formatTime = (sec: number) => `0:${sec.toString().padStart(2, '0')}`;

  const waveformHeights = [10, 18, 26, 14, 28, 20, 24, 14, 22, 16, 26, 12, 18, 24, 16, 12];
  const progressRatio = elapsedSeconds / 30;
  const activeBars = Math.round(progressRatio * waveformHeights.length);

  return (
    <div className="max-w-2xl mx-auto pb-28 space-y-6">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] min-w-[44px] rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          aria-label="뒤로 가기"
        >
          <ChevronLeft size={20} />
        </button>

        <span className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 text-xs font-semibold text-slate-700 truncate max-w-[200px]">
          {song.keyword} 추천곡
        </span>

        <button
          type="button"
          onClick={handleShare}
          className="min-h-[44px] min-w-[44px] rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          aria-label="곡 추천 공유하기"
        >
          {copied ? <Check size={18} className="text-indigo-600" /> : <Share2 size={18} />}
        </button>
      </header>

      {/* Album Cover & Title */}
      <section className="flex flex-col items-center text-center space-y-4 pt-1">
        <AlbumArt color={song.cover_color} title={song.title} size="lg" />

        <div className="space-y-1.5 max-w-lg px-2">
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 text-balance">
            {song.title}
          </h1>
          <p className="text-sm sm:text-base font-medium text-slate-500">
            {song.artist}
          </p>
        </div>

        {/* Mood Metadata Tags */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 font-semibold">
            {song.keyword}
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-medium">
            #새벽감성
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-medium">
            {song.badge_text}
          </span>
        </div>
      </section>

      {/* 30-sec Preview Player */}
      <section className="bg-white rounded-3xl p-4 border border-slate-200/80 flex items-center justify-between gap-4 shadow-xs">
        <button
          type="button"
          onClick={togglePreview}
          className="w-11 h-11 rounded-full bg-[#4F46E5] hover:bg-indigo-700 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-500/25 transition-colors cursor-pointer"
          aria-label={isPlaying ? '미리듣기 일시정지' : '30초 미리듣기 재생'}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
        </button>

        <div className="flex-1 flex items-center gap-1.5 h-8 overflow-hidden" aria-hidden="true">
          {waveformHeights.map((h, idx) => (
            <span
              key={idx}
              className={`flex-1 max-w-[6px] rounded-full transition-colors ${
                idx < activeBars ? 'bg-[#4F46E5]' : 'bg-slate-200'
              }`}
              style={{ height: `${h}px` }}
            />
          ))}
        </div>

        <div className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap shrink-0">
          {formatTime(elapsedSeconds)} / 0:30 미리듣기
        </div>
      </section>

      {/* Reason Card */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 space-y-3 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-[#4F46E5]">
            이 키워드에 추천하는 이유
          </span>
          <span className="text-xs font-medium text-slate-500">
            {song.curator_name}
          </span>
        </div>

        <p className="text-[15px] text-slate-800 leading-relaxed">
          {song.recommend_reason}
        </p>

        <div className="pt-2 flex items-center justify-end gap-1.5 text-xs font-medium text-slate-500 tabular-nums">
          <Heart size={14} className="text-rose-500" fill="currentColor" />
          <span>이 추천에 {song.likes_count.toLocaleString()}명이 공감</span>
        </div>
      </section>

      {/* Streaming Links */}
      <section className="space-y-3 pt-1">
        <p className="text-center text-xs text-slate-500">
          내 스트리밍 앱에서 1초 만에 바로 전곡 재생 · 별도 가입 없음
        </p>
        <div className="grid grid-cols-4 gap-2.5">
          {STREAMING_PLATFORMS.map(({ id, name, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => handleOpenPlatform(name)}
              className="min-h-[68px] rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-200 hover:bg-slate-50 transition-colors flex flex-col items-center justify-center gap-1.5 text-slate-700 cursor-pointer"
            >
              <Icon size={18} className="text-slate-700" />
              <span className="text-xs font-semibold">{name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Pinned Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onLike(song)}
            className={`min-h-[50px] px-5 rounded-2xl border flex items-center justify-center gap-2 font-semibold text-sm tabular-nums transition-all cursor-pointer shrink-0 ${
              isLiked
                ? 'border-rose-300 bg-rose-50 text-rose-600'
                : 'border-rose-200 bg-white text-rose-500 hover:bg-rose-50/60'
            }`}
            aria-label="이 추천곡에 공감하기"
          >
            <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
            <span>{song.likes_count.toLocaleString()}</span>
          </button>

          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onSaveToPlaylist(song)}
            className={`flex-1 min-h-[50px] px-5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isSaved
                ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-md shadow-slate-900/15'
                : 'bg-[#4F46E5] hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/25'
            }`}
          >
            <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} />
            <span>
              {isSaved ? '내 플레이리스트에 저장됨 (+공감 반영)' : '내 플레이리스트에 저장하기'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
