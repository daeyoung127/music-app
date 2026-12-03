import React, { useState } from 'react';
import { Music2, Search, X } from 'lucide-react';
import { MOOD_SWATCHES } from '../data/mockSongs';
import { NewSongPayload } from '../types';
import { AlbumArt } from './AlbumArt';

interface AddSongViewProps {
  initialKeyword?: string;
  onCancel: () => void;
  onSubmitSong: (payload: NewSongPayload) => Promise<void>;
}

const PRESET_TAGS = ['#비오는날', '#밤샘작업', '#출근길', '#새벽감성', '#운동텐션'];

export const AddSongView: React.FC<AddSongViewProps> = ({
  initialKeyword = '#비오는날',
  onCancel,
  onSubmitSong,
}) => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [keyword, setKeyword] = useState(initialKeyword || '#비오는날');
  const [reason, setReason] = useState('');
  const [coverColor, setCoverColor] = useState(MOOD_SWATCHES[0].color);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizeTag = (raw: string) => {
    const trimmed = raw.trim().replace(/\s+/g, '');
    if (!trimmed) return '';
    return trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedTitle = title.trim();
    const trimmedArtist = artist.trim();
    const formattedKeyword = normalizeTag(keyword);
    const trimmedReason = reason.trim();

    if (!trimmedTitle) {
      setErrorMsg('추천할 곡 제목을 입력해 주세요.');
      return;
    }
    if (!trimmedArtist) {
      setErrorMsg('아티스트명을 입력해 주세요.');
      return;
    }
    if (!formattedKeyword) {
      setErrorMsg('어울리는 상황 해시태그를 선택하거나 입력해 주세요.');
      return;
    }
    if (!trimmedReason) {
      setErrorMsg('한 줄 감성 코멘트를 남겨 주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitSong({
        title: trimmedTitle,
        artist: trimmedArtist,
        keyword: formattedKeyword,
        recommend_reason: trimmedReason,
        cover_color: coverColor,
      });
    } catch {
      setErrorMsg('등록 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-10 space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] min-w-[44px] rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            aria-label="닫기"
          >
            <X size={20} />
          </button>
          <h1 className="font-display text-xl font-bold tracking-tight text-slate-900">
            내 인생곡 추천하기
          </h1>
        </div>
        <span className="text-xs font-semibold text-indigo-600 whitespace-nowrap">
          15초 완료
        </span>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Track Info Input Section */}
        <section className="bg-white rounded-3xl p-5 border border-slate-200/80 space-y-4 shadow-xs">
          <div className="space-y-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-500 mb-1.5 block">
                곡 제목
              </span>
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="예: 새벽 2시, 너의 창가"
                  className="w-full h-12 pl-10 pr-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition-all"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-500 mb-1.5 block">
                아티스트
              </span>
              <div className="relative">
                <Music2
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  placeholder="예: 오혁 (OHHYUK)"
                  className="w-full h-12 pl-10 pr-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition-all"
                />
              </div>
            </label>
          </div>

          {/* Live Track Preview + Cover Color Swatch Selector */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <AlbumArt
                color={coverColor}
                title={title || '추천 곡 미리보기'}
                size="sm"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {title.trim() || '곡 제목 미리보기'}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {artist.trim() || '아티스트명'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0" aria-label="커버 무드 컬러 선택">
              {MOOD_SWATCHES.map((swatch) => {
                const isSelected = coverColor === swatch.color;
                return (
                  <button
                    key={swatch.color}
                    type="button"
                    onClick={() => setCoverColor(swatch.color)}
                    title={swatch.label}
                    aria-label={swatch.label}
                    className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-offset-2 ring-indigo-600 scale-110'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: swatch.color }}
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* Mood Keyword Selector */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            어떤 상황에 어울리나요?
          </h2>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 font-bold text-sm">
              #
            </span>
            <input
              type="text"
              value={keyword.replace(/^#/, '')}
              onChange={(e) => setKeyword(`#${e.target.value.replace(/^#/, '')}`)}
              placeholder="태그 직접 입력 (예: 비오는날)"
              className="w-full h-12 pl-9 pr-4 rounded-2xl bg-white border border-slate-200/80 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESET_TAGS.map((tag) => {
              const isSelected = keyword.trim().toLowerCase() === tag.toLowerCase();
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setKeyword(tag)}
                  className={`min-h-[40px] px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/20'
                      : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </section>

        {/* One-line Comment */}
        <section className="space-y-2.5">
          <label className="block text-base font-bold text-slate-900">
            한 줄 감성 코멘트
          </label>
          <div className="bg-white rounded-3xl p-4 border border-slate-200/80 focus-within:ring-2 focus-within:ring-indigo-500/25 focus-within:border-indigo-500 transition-all">
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value.slice(0, 80))}
              rows={3}
              maxLength={80}
              placeholder="비 오는 새벽, 작업실 창밖 보면서 들으면 딱 좋아요"
              className="w-full resize-none bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none leading-relaxed"
            />
            <div className="text-right text-xs text-slate-400 tabular-nums pt-1">
              {reason.length} / 80
            </div>
          </div>
        </section>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-medium text-rose-700"
          >
            {errorMsg}
          </div>
        )}

        <div className="space-y-2.5 pt-2">
          <p className="text-center text-xs text-slate-400">
            추천자 ‘감성튜너 민지’ 이름으로 홈 피드 최신순에 즉시 공유됩니다
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-14 rounded-2xl bg-[#4F46E5] hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-base shadow-lg shadow-indigo-500/25 active:scale-[0.99] transition-all cursor-pointer"
          >
            {isSubmitting ? '추천 곡 등록 중...' : '추천 곡 등록 완료하기'}
          </button>
        </div>
      </form>
    </div>
  );
};
