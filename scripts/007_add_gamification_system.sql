-- Add gamification system tables for elite functionality

-- Create user_streaks table for tracking consecutive activities
CREATE TABLE IF NOT EXISTS public.user_streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  streak_type TEXT NOT NULL CHECK (streak_type IN ('workout', 'meal_log', 'water_intake', 'progress_log')),
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_activity_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, streak_type)
);

-- Create badges table for available badges
CREATE TABLE IF NOT EXISTS public.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon_name TEXT NOT NULL,
  category TEXT CHECK (category IN ('streak', 'milestone', 'achievement', 'social')),
  requirement_type TEXT NOT NULL, -- 'count', 'streak', 'value', 'date'
  requirement_value INTEGER NOT NULL,
  requirement_unit TEXT, -- 'workouts', 'days', 'kg', etc.
  points INTEGER DEFAULT 0,
  rarity TEXT CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')) DEFAULT 'common',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_badges table for earned badges
CREATE TABLE IF NOT EXISTS public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
  earned_date DATE NOT NULL DEFAULT CURRENT_DATE,
  progress_value INTEGER DEFAULT 0, -- Current progress towards badge
  is_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

-- Create leaderboards table for social competition
CREATE TABLE IF NOT EXISTS public.leaderboards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  metric_type TEXT NOT NULL CHECK (metric_type IN ('total_workouts', 'total_calories', 'streak_days', 'weight_lost', 'badges_earned')),
  time_period TEXT CHECK (time_period IN ('weekly', 'monthly', 'all_time')) DEFAULT 'weekly',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create leaderboard_entries table for user rankings
CREATE TABLE IF NOT EXISTS public.leaderboard_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  leaderboard_id UUID NOT NULL REFERENCES public.leaderboards(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  score DECIMAL(10,2) NOT NULL DEFAULT 0,
  rank_position INTEGER,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(leaderboard_id, user_id, period_start)
);

-- Create user_points table for point tracking
CREATE TABLE IF NOT EXISTS public.user_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total_points INTEGER DEFAULT 0,
  points_this_week INTEGER DEFAULT 0,
  points_this_month INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  experience_points INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Enable Row Level Security
ALTER TABLE public.user_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_points ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_streaks
CREATE POLICY "user_streaks_select_own" ON public.user_streaks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "user_streaks_insert_own" ON public.user_streaks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "user_streaks_update_own" ON public.user_streaks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "user_streaks_delete_own" ON public.user_streaks FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for badges (public read, admin write)
CREATE POLICY "badges_select_all" ON public.badges FOR SELECT USING (true);

-- Create RLS policies for user_badges
CREATE POLICY "user_badges_select_own" ON public.user_badges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "user_badges_insert_own" ON public.user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "user_badges_update_own" ON public.user_badges FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "user_badges_delete_own" ON public.user_badges FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for leaderboards (public read)
CREATE POLICY "leaderboards_select_all" ON public.leaderboards FOR SELECT USING (true);

-- Create RLS policies for leaderboard_entries (public read for rankings)
CREATE POLICY "leaderboard_entries_select_all" ON public.leaderboard_entries FOR SELECT USING (true);
CREATE POLICY "leaderboard_entries_insert_own" ON public.leaderboard_entries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "leaderboard_entries_update_own" ON public.leaderboard_entries FOR UPDATE USING (auth.uid() = user_id);

-- Create RLS policies for user_points
CREATE POLICY "user_points_select_own" ON public.user_points FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "user_points_insert_own" ON public.user_points FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "user_points_update_own" ON public.user_points FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "user_points_delete_own" ON public.user_points FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_streaks_user_type ON public.user_streaks(user_id, streak_type);
CREATE INDEX IF NOT EXISTS idx_user_badges_user_id ON public.user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_badge_id ON public.user_badges(badge_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_entries_leaderboard ON public.leaderboard_entries(leaderboard_id, rank_position);
CREATE INDEX IF NOT EXISTS idx_leaderboard_entries_user ON public.leaderboard_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_user_points_user_id ON public.user_points(user_id);

-- Insert sample badges
INSERT INTO public.badges (name, description, icon_name, category, requirement_type, requirement_value, requirement_unit, points, rarity) VALUES
('First Steps', 'Complete your first workout', 'trophy', 'milestone', 'count', 1, 'workouts', 10, 'common'),
('Consistency King', 'Log workouts for 7 consecutive days', 'flame', 'streak', 'streak', 7, 'days', 50, 'rare'),
('Meal Master', 'Log 50 meals', 'utensils', 'milestone', 'count', 50, 'meals', 30, 'common'),
('Hydration Hero', 'Drink 2L of water for 30 days', 'droplet', 'streak', 'streak', 30, 'days', 75, 'epic'),
('Weight Warrior', 'Lose 5kg', 'target', 'achievement', 'value', 5, 'kg', 100, 'epic'),
('Strength Seeker', 'Complete 100 strength workouts', 'dumbbell', 'milestone', 'count', 100, 'workouts', 150, 'legendary'),
('Early Bird', 'Complete 20 morning workouts', 'sunrise', 'achievement', 'count', 20, 'workouts', 40, 'rare'),
('Night Owl', 'Complete 20 evening workouts', 'moon', 'achievement', 'count', 20, 'workouts', 40, 'rare'),
('Social Butterfly', 'Share 10 progress updates', 'share', 'social', 'count', 10, 'shares', 25, 'common'),
('Perfectionist', 'Complete a full week without missing any planned activities', 'star', 'achievement', 'streak', 7, 'days', 200, 'legendary');

-- Insert sample leaderboards
INSERT INTO public.leaderboards (name, description, metric_type, time_period) VALUES
('Weekly Workout Warriors', 'Most workouts completed this week', 'total_workouts', 'weekly'),
('Monthly Calorie Crushers', 'Most calories burned this month', 'total_calories', 'monthly'),
('Streak Champions', 'Longest current workout streak', 'streak_days', 'all_time'),
('Transformation Titans', 'Most weight lost (all time)', 'weight_lost', 'all_time'),
('Badge Collectors', 'Most badges earned', 'badges_earned', 'all_time');

-- Initialize user points and streaks for current user
INSERT INTO public.user_points (user_id, total_points, level, experience_points) VALUES
(auth.uid(), 85, 2, 85)
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.user_streaks (user_id, streak_type, current_streak, longest_streak, last_activity_date) VALUES
(auth.uid(), 'workout', 5, 12, CURRENT_DATE),
(auth.uid(), 'meal_log', 3, 8, CURRENT_DATE),
(auth.uid(), 'water_intake', 7, 15, CURRENT_DATE)
ON CONFLICT (user_id, streak_type) DO NOTHING;

-- Award some initial badges
INSERT INTO public.user_badges (user_id, badge_id, earned_date, is_completed) VALUES
(auth.uid(), (SELECT id FROM public.badges WHERE name = 'First Steps'), CURRENT_DATE - INTERVAL '10 days', true),
(auth.uid(), (SELECT id FROM public.badges WHERE name = 'Meal Master'), CURRENT_DATE - INTERVAL '5 days', true),
(auth.uid(), (SELECT id FROM public.badges WHERE name = 'Consistency King'), CURRENT_DATE - INTERVAL '2 days', true)
ON CONFLICT (user_id, badge_id) DO NOTHING;

-- Create function to update streaks
CREATE OR REPLACE FUNCTION update_user_streak(
  p_user_id UUID,
  p_streak_type TEXT,
  p_activity_date DATE DEFAULT CURRENT_DATE
) RETURNS void AS $$
DECLARE
  current_record RECORD;
  new_streak INTEGER;
BEGIN
  -- Get current streak record
  SELECT * INTO current_record 
  FROM public.user_streaks 
  WHERE user_id = p_user_id AND streak_type = p_streak_type;
  
  IF current_record IS NULL THEN
    -- Create new streak record
    INSERT INTO public.user_streaks (user_id, streak_type, current_streak, longest_streak, last_activity_date)
    VALUES (p_user_id, p_streak_type, 1, 1, p_activity_date);
  ELSE
    -- Check if activity is consecutive
    IF current_record.last_activity_date = p_activity_date - INTERVAL '1 day' THEN
      new_streak := current_record.current_streak + 1;
    ELSIF current_record.last_activity_date = p_activity_date THEN
      -- Same day, no change
      RETURN;
    ELSE
      -- Streak broken, reset to 1
      new_streak := 1;
    END IF;
    
    -- Update streak record
    UPDATE public.user_streaks 
    SET 
      current_streak = new_streak,
      longest_streak = GREATEST(longest_streak, new_streak),
      last_activity_date = p_activity_date,
      updated_at = NOW()
    WHERE user_id = p_user_id AND streak_type = p_streak_type;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
