export interface SongRecommendation {
  id: number | string;
  title: string;
  artist: string;
  keyword: string;
  recommend_reason: string;
  curator_name: string;
  likes_count: number;
  badge_text: string;
  cover_color: string;
  created_at: string;
}

export interface NewSongPayload {
  title: string;
  artist: string;
  keyword: string;
  recommend_reason: string;
  cover_color: string;
}

export interface TalkThread {
  id: string;
  timeAgo: string;
  replyCount: number;
  isFirstBonus: boolean;
  question: string;
  tags: string[];
  featuredSongId?: number | string;
  featuredSongTitle?: string;
  featuredSongArtist?: string;
  empathyCount?: number;
}

export type AppScreen = 'home' | 'onboarding' | 'add' | 'talk' | 'my' | 'detail';
