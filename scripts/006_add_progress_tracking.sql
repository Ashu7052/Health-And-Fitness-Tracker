-- Add advanced progress tracking tables for elite functionality

-- Create progress_logs table for comprehensive body tracking
CREATE TABLE IF NOT EXISTS public.progress_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  weight_kg DECIMAL(5,2),
  body_fat_percentage DECIMAL(4,2),
  muscle_mass_kg DECIMAL(5,2),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create body_measurements table for detailed measurements
CREATE TABLE IF NOT EXISTS public.body_measurements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  progress_log_id UUID REFERENCES public.progress_logs(id) ON DELETE CASCADE,
  measurement_date DATE NOT NULL DEFAULT CURRENT_DATE,
  chest_cm DECIMAL(5,2),
  waist_cm DECIMAL(5,2),
  hips_cm DECIMAL(5,2),
  bicep_left_cm DECIMAL(5,2),
  bicep_right_cm DECIMAL(5,2),
  thigh_left_cm DECIMAL(5,2),
  thigh_right_cm DECIMAL(5,2),
  neck_cm DECIMAL(5,2),
  forearm_left_cm DECIMAL(5,2),
  forearm_right_cm DECIMAL(5,2),
  calf_left_cm DECIMAL(5,2),
  calf_right_cm DECIMAL(5,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create progress_photos table for before/after comparisons
CREATE TABLE IF NOT EXISTS public.progress_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  progress_log_id UUID REFERENCES public.progress_logs(id) ON DELETE CASCADE,
  photo_date DATE NOT NULL DEFAULT CURRENT_DATE,
  photo_type TEXT CHECK (photo_type IN ('front', 'side', 'back', 'custom')),
  photo_url TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create fitness_goals table for tracking specific targets
CREATE TABLE IF NOT EXISTS public.fitness_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_type TEXT CHECK (goal_type IN ('weight_loss', 'weight_gain', 'muscle_gain', 'strength', 'endurance', 'body_fat', 'measurement')),
  target_value DECIMAL(8,2) NOT NULL,
  current_value DECIMAL(8,2),
  unit TEXT NOT NULL, -- kg, lbs, cm, inches, percentage, etc.
  target_date DATE,
  measurement_type TEXT, -- for measurement goals: chest, waist, etc.
  is_achieved BOOLEAN DEFAULT FALSE,
  achieved_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create achievements table for milestone tracking
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  icon_name TEXT,
  earned_date DATE NOT NULL DEFAULT CURRENT_DATE,
  points INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.progress_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.body_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fitness_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for progress_logs
CREATE POLICY "progress_logs_select_own" ON public.progress_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "progress_logs_insert_own" ON public.progress_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "progress_logs_update_own" ON public.progress_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "progress_logs_delete_own" ON public.progress_logs FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for body_measurements
CREATE POLICY "body_measurements_select_own" ON public.body_measurements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "body_measurements_insert_own" ON public.body_measurements FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "body_measurements_update_own" ON public.body_measurements FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "body_measurements_delete_own" ON public.body_measurements FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for progress_photos
CREATE POLICY "progress_photos_select_own" ON public.progress_photos FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "progress_photos_insert_own" ON public.progress_photos FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "progress_photos_update_own" ON public.progress_photos FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "progress_photos_delete_own" ON public.progress_photos FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for fitness_goals
CREATE POLICY "fitness_goals_select_own" ON public.fitness_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "fitness_goals_insert_own" ON public.fitness_goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "fitness_goals_update_own" ON public.fitness_goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "fitness_goals_delete_own" ON public.fitness_goals FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for achievements
CREATE POLICY "achievements_select_own" ON public.achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "achievements_insert_own" ON public.achievements FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "achievements_update_own" ON public.achievements FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "achievements_delete_own" ON public.achievements FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_progress_logs_user_date ON public.progress_logs(user_id, log_date);
CREATE INDEX IF NOT EXISTS idx_body_measurements_user_date ON public.body_measurements(user_id, measurement_date);
CREATE INDEX IF NOT EXISTS idx_progress_photos_user_date ON public.progress_photos(user_id, photo_date);
CREATE INDEX IF NOT EXISTS idx_fitness_goals_user_type ON public.fitness_goals(user_id, goal_type);
CREATE INDEX IF NOT EXISTS idx_achievements_user_date ON public.achievements(user_id, earned_date);

-- Insert sample progress data
INSERT INTO public.progress_logs (user_id, log_date, weight_kg, body_fat_percentage, notes) VALUES
(auth.uid(), CURRENT_DATE - INTERVAL '30 days', 75.5, 18.5, 'Starting my fitness journey'),
(auth.uid(), CURRENT_DATE - INTERVAL '15 days', 74.2, 17.8, 'Making good progress'),
(auth.uid(), CURRENT_DATE, 73.1, 16.9, 'Feeling stronger and leaner');

-- Insert sample body measurements
INSERT INTO public.body_measurements (user_id, measurement_date, chest_cm, waist_cm, bicep_left_cm, bicep_right_cm) VALUES
(auth.uid(), CURRENT_DATE - INTERVAL '30 days', 98.5, 82.0, 35.2, 35.0),
(auth.uid(), CURRENT_DATE, 100.1, 79.5, 36.8, 36.5);

-- Insert sample fitness goals
INSERT INTO public.fitness_goals (user_id, goal_type, target_value, current_value, unit, target_date) VALUES
(auth.uid(), 'weight_loss', 70.0, 73.1, 'kg', CURRENT_DATE + INTERVAL '60 days'),
(auth.uid(), 'body_fat', 15.0, 16.9, 'percentage', CURRENT_DATE + INTERVAL '90 days'),
(auth.uid(), 'measurement', 102.0, 100.1, 'cm', CURRENT_DATE + INTERVAL '45 days');

-- Update the last goal to specify it's for chest measurement
UPDATE public.fitness_goals 
SET measurement_type = 'chest' 
WHERE goal_type = 'measurement' AND target_value = 102.0;

-- Insert sample achievements
INSERT INTO public.achievements (user_id, achievement_type, title, description, icon_name, points) VALUES
(auth.uid(), 'milestone', 'First Workout', 'Completed your first workout session', 'trophy', 10),
(auth.uid(), 'streak', '7-Day Streak', 'Logged workouts for 7 consecutive days', 'flame', 25),
(auth.uid(), 'progress', 'Weight Loss Warrior', 'Lost your first 2kg', 'target', 50);
