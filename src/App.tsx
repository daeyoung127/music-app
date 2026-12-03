import { useCallback, useEffect, useState } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CheckCircle2 } from 'lucide-react';
import { AddSongView } from './components/AddSongView';
import { DesktopTopBar, MobileBottomNav } from './components/BottomNav';
import { HomeFeedView } from './components/HomeFeedView';
import { LiveTalkView } from './components/LiveTalkView';
import { MyPageView } from './components/MyPageView';
import { OnboardingView } from './components/OnboardingView';
import { TrackDetailView } from './components/TrackDetailView';
import { INITIAL_MOCK_SONGS, INITIAL_TALK_THREADS } from './data/mockSongs';
import { AppScreen, NewSongPayload, SongRecommendation, TalkThread } from './types';

const SUPABASE_URL = 'https://bodnksnbjjthywgytbfe.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_kgMWmJDzniWGw_C4nLGAhw_8L0DyiY6';

const isSupabaseConfigured =
  Boolean(SUPABASE_URL) &&
  Boolean(SUPABASE_ANON_KEY) &&
  !SUPABASE_URL.includes('YOUR_SUPABASE_URL') &&
  !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY') &&
  /^https?:\/\//.test(SUPABASE_URL);

let supabase: SupabaseClient | null = null;
if (isSupabaseConfigured) {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch {
    supabase = null;
  }
}

const SONG_SELECT_COLUMNS =
  'id, title, artist, keyword, recommend_reason, curator_name, likes_count, badge_text, cover_color, created_at';

const SAVED_STORAGE_KEY = 'moodtuning_saved_song_ids';
const LIKED_STORAGE_KEY = 'moodtuning_liked_song_ids';

function normalizeSongRow(row: Partial<SongRecommendation>): SongRecommendation {
  return {
    id: row.id ?? `local-${Date.now()}`,
    title: String(row.title ?? '제목 없는 곡'),
    artist: String(row.artist ?? '아티스트 미상'),
    keyword: String(row.keyword ?? '#비오는날'),
    recommend_reason: String(row.recommend_reason ?? ''),
    curator_name: String(row.curator_name ?? '감성튜너 민지'),
    likes_count: Number(row.likes_count ?? 1),
    badge_text: String(row.badge_text ?? '방금 등록된 따끈한 추천'),
    cover_color: String(row.cover_color ?? '#1E2942'),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

function readStoredIds(key: string, fallback: Array<number | string>): Array<number | string> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('home');
  const [previousScreen, setPreviousScreen] = useState<AppScreen>('home');

  const [songs, setSongs] = useState<SongRecommendation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isUpdatingSong, setIsUpdatingSong] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeKeyword, setActiveKeyword] = useState<string>('전체');
  const [addInitialKeyword, setAddInitialKeyword] = useState<string>('#비오는날');

  const [selectedSongId, setSelectedSongId] = useState<number | string | null>(null);
  const [savedSongIds, setSavedSongIds] = useState<Array<number | string>>(() =>
    readStoredIds(SAVED_STORAGE_KEY, [1, 2])
  );
  const [likedSongIds, setLikedSongIds] = useState<Array<number | string>>(() =>
    readStoredIds(LIKED_STORAGE_KEY, [1])
  );

  const [talkThreads, setTalkThreads] = useState<TalkThread[]>(INITIAL_TALK_THREADS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedSongIds));
    } catch {
      // ignore storage errors
    }
  }, [savedSongIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(likedSongIds));
    } catch {
      // ignore storage errors
    }
  }, [likedSongIds]);

  // Fetch song_recommendations ordered by created_at DESC on entry + subscribe to realtime updates
  useEffect(() => {
    let isMounted = true;

    const loadSongs = async () => {
      if (!supabase) {
        if (isMounted) {
          setSongs(INITIAL_MOCK_SONGS);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('song_recommendations')
          .select(SONG_SELECT_COLUMNS)
          .order('created_at', { ascending: false });

        if (!isMounted) return;

        if (error) {
          console.warn('Supabase SELECT fallback to mock data:', error.message);
          setSongs(INITIAL_MOCK_SONGS);
        } else if (Array.isArray(data) && data.length > 0) {
          setSongs(data.map(normalizeSongRow));
        } else {
          setSongs(INITIAL_MOCK_SONGS);
        }
      } catch (err) {
        console.warn('Supabase connection fallback to mock data:', err);
        if (isMounted) {
          setSongs(INITIAL_MOCK_SONGS);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSongs();

    if (!supabase) {
      return () => {
        isMounted = false;
      };
    }

    const channel = supabase
      .channel('song_recommendations_realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'song_recommendations' },
        (payload) => {
          const inserted = normalizeSongRow(payload.new as Partial<SongRecommendation>);
          setSongs((prev) => {
            if (prev.some((s) => String(s.id) === String(inserted.id))) {
              return prev;
            }
            return [inserted, ...prev];
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'song_recommendations' },
        (payload) => {
          const updated = normalizeSongRow(payload.new as Partial<SongRecommendation>);
          setSongs((prev) =>
            prev.map((s) => (String(s.id) === String(updated.id) ? updated : s))
          );
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase?.removeChannel(channel);
    };
  }, []);

  const navigateTo = (screen: AppScreen) => {
    if (screen !== 'detail') {
      setPreviousScreen(currentScreen === 'detail' ? 'home' : currentScreen);
    }
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() !== '') {
      setActiveKeyword('전체');
    }
  };

  const handleKeywordChange = (keyword: string) => {
    setActiveKeyword(keyword);
    setSearchQuery('');
  };

  const handleSelectSong = (song: SongRecommendation) => {
    setPreviousScreen(currentScreen === 'detail' ? 'home' : currentScreen);
    setSelectedSongId(song.id);
    setCurrentScreen('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // INSERT new recommendation into Supabase song_recommendations
  const handleAddSong = async (payload: NewSongPayload) => {
    const nowIso = new Date().toISOString();
    const insertPayload = {
      title: payload.title,
      artist: payload.artist,
      keyword: payload.keyword,
      recommend_reason: payload.recommend_reason,
      curator_name: '감성튜너 민지',
      likes_count: 1,
      badge_text: '방금 등록된 따끈한 추천',
      cover_color: payload.cover_color || '#1E2942',
      created_at: nowIso,
    };

    let createdSong: SongRecommendation;

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('song_recommendations')
          .insert([insertPayload])
          .select(SONG_SELECT_COLUMNS)
          .single();

        if (error || !data) {
          console.warn('Supabase INSERT fallback:', error?.message);
          createdSong = normalizeSongRow({
            ...insertPayload,
            id: `local-${Date.now()}`,
          });
        } else {
          createdSong = normalizeSongRow(data);
        }
      } catch (err) {
        console.warn('Supabase INSERT exception fallback:', err);
        createdSong = normalizeSongRow({
          ...insertPayload,
          id: `local-${Date.now()}`,
        });
      }
    } else {
      createdSong = normalizeSongRow({
        ...insertPayload,
        id: `local-${Date.now()}`,
      });
    }

    setSongs((prev) => {
      const deduped = prev.filter((s) => String(s.id) !== String(createdSong.id));
      return [createdSong, ...deduped];
    });
    setSearchQuery('');
    setActiveKeyword('전체');
    setCurrentScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`‘${createdSong.title}’ 추천곡이 홈 피드에 등록되었어요!`);
  };

  // Increment likes_count by +1 in Supabase (used in TrackDetailView & HomeFeedView)
  const incrementSongLikes = async (song: SongRecommendation) => {
    const nextLikesCount = Number(song.likes_count || 0) + 1;

    setSongs((prev) =>
      prev.map((item) =>
        String(item.id) === String(song.id)
          ? { ...item, likes_count: nextLikesCount }
          : item
      )
    );

    if (supabase) {
      setIsUpdatingSong(true);
      try {
        const { data, error } = await supabase
          .from('song_recommendations')
          .update({ likes_count: nextLikesCount })
          .eq('id', song.id)
          .select(SONG_SELECT_COLUMNS)
          .maybeSingle();

        if (!error && data) {
          const updated = normalizeSongRow(data);
          setSongs((prev) =>
            prev.map((item) => (String(item.id) === String(updated.id) ? updated : item))
          );
        } else if (error) {
          console.warn('Supabase UPDATE likes_count warning:', error.message);
        }
      } catch (err) {
        console.warn('Supabase UPDATE likes_count exception:', err);
      } finally {
        setIsUpdatingSong(false);
      }
    }
  };

  const handleToggleLikeFromHome = async (song: SongRecommendation) => {
    const alreadyLiked = likedSongIds.some((id) => String(id) === String(song.id));
    if (alreadyLiked) {
      setLikedSongIds((prev) => prev.filter((id) => String(id) !== String(song.id)));
      return;
    }
    setLikedSongIds((prev) => [...prev, song.id]);
    await incrementSongLikes(song);
  };

  const handleToggleSaveFromHome = (song: SongRecommendation) => {
    const alreadySaved = savedSongIds.some((id) => String(id) === String(song.id));
    if (alreadySaved) {
      setSavedSongIds((prev) => prev.filter((id) => String(id) !== String(song.id)));
      showToast('플레이리스트 저장 목록에서 제외했어요.');
    } else {
      setSavedSongIds((prev) => [...prev, song.id]);
      showToast('마이페이지 저장 목록에 추가했어요.');
    }
  };

  const handleDetailLike = async (song: SongRecommendation) => {
    if (!likedSongIds.some((id) => String(id) === String(song.id))) {
      setLikedSongIds((prev) => [...prev, song.id]);
    }
    await incrementSongLikes(song);
    showToast('추천에 공감을 남겼어요 (+1)');
  };

  const handleDetailSave = async (song: SongRecommendation) => {
    if (!savedSongIds.some((id) => String(id) === String(song.id))) {
      setSavedSongIds((prev) => [...prev, song.id]);
    }
    await incrementSongLikes(song);
    showToast('내 플레이리스트에 저장되고 공감이 반영되었어요!');
  };

  const handleApplyMoods = (selectedMoods: string[]) => {
    if (selectedMoods.length > 0) {
      setActiveKeyword(selectedMoods[0]);
    } else {
      setActiveKeyword('전체');
    }
    setSearchQuery('');
    setCurrentScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateTalkThread = (questionText: string, tags: string[]) => {
    const newThread: TalkThread = {
      id: `talk-${Date.now()}`,
      timeAgo: '방금 전 요청',
      replyCount: 0,
      isFirstBonus: true,
      question: questionText,
      tags,
    };
    setTalkThreads((prev) => [newThread, ...prev]);
    showToast('실시간 감성 토크에 선곡 요청을 올렸어요.');
  };

  const handleEmpathizeThread = (threadId: string) => {
    setTalkThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, empathyCount: (t.empathyCount ?? 0) + 1 } : t
      )
    );
  };

  const selectedSong =
    songs.find((s) => String(s.id) === String(selectedSongId)) ?? songs[0] ?? null;

  const showMobileNav =
    currentScreen === 'home' ||
    currentScreen === 'add' ||
    currentScreen === 'talk' ||
    currentScreen === 'my';

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-slate-900">
      <DesktopTopBar currentScreen={currentScreen} onNavigate={navigateTo} />

      <main
        className={`max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-7 ${
          showMobileNav ? 'pb-24 lg:pb-12' : 'pb-12'
        }`}
      >
        {currentScreen === 'home' && (
          <HomeFeedView
            songs={songs}
            loading={loading}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            activeKeyword={activeKeyword}
            onKeywordChange={handleKeywordChange}
            savedSongIds={savedSongIds}
            likedSongIds={likedSongIds}
            onSelectSong={handleSelectSong}
            onToggleLike={handleToggleLikeFromHome}
            onToggleSave={handleToggleSaveFromHome}
            onOpenOnboarding={() => navigateTo('onboarding')}
            onOpenAdd={() => {
              setAddInitialKeyword(
                activeKeyword === '전체' ? '#비오는날' : activeKeyword
              );
              navigateTo('add');
            }}
          />
        )}

        {currentScreen === 'onboarding' && (
          <OnboardingView
            onApplyMoods={handleApplyMoods}
            onSkip={() => navigateTo('home')}
          />
        )}

        {currentScreen === 'add' && (
          <AddSongView
            initialKeyword={addInitialKeyword}
            onCancel={() => navigateTo('home')}
            onSubmitSong={handleAddSong}
          />
        )}

        {currentScreen === 'talk' && (
          <LiveTalkView
            threads={talkThreads}
            songs={songs}
            onCreateThread={handleCreateTalkThread}
            onEmpathizeThread={handleEmpathizeThread}
            onSelectSongById={(songId) => {
              const target = songs.find((s) => String(s.id) === String(songId));
              if (target) handleSelectSong(target);
            }}
            onRecommendForTag={(tag) => {
              setAddInitialKeyword(tag);
              navigateTo('add');
            }}
          />
        )}

        {currentScreen === 'my' && (
          <MyPageView
            songs={songs}
            savedSongIds={savedSongIds}
            onSelectSong={handleSelectSong}
            onOpenAdd={() => navigateTo('add')}
            onOpenFilterKeyword={(kw) => {
              setActiveKeyword(kw);
              setSearchQuery('');
              navigateTo('home');
            }}
          />
        )}

        {currentScreen === 'detail' && selectedSong && (
          <TrackDetailView
            song={selectedSong}
            isLiked={likedSongIds.some(
              (id) => String(id) === String(selectedSong.id)
            )}
            isSaved={savedSongIds.some(
              (id) => String(id) === String(selectedSong.id)
            )}
            isUpdating={isUpdatingSong}
            onBack={() =>
              setCurrentScreen(previousScreen === 'detail' ? 'home' : previousScreen)
            }
            onLike={handleDetailLike}
            onSaveToPlaylist={handleDetailSave}
            onNotify={showToast}
          />
        )}
      </main>

      {showMobileNav && (
        <MobileBottomNav currentScreen={currentScreen} onNavigate={navigateTo} />
      )}

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 lg:bottom-8 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#12172D] text-white text-xs sm:text-sm font-medium shadow-lg shadow-slate-900/20 flex items-center gap-2 whitespace-nowrap"
        >
          <CheckCircle2 size={16} className="text-indigo-300 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
