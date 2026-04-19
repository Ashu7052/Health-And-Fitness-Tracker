-- Add workout routine builder tables for elite functionality

-- Create workout_routines table for custom workout plans
CREATE TABLE IF NOT EXISTS public.workout_routines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT CHECK (category IN ('strength', 'cardio', 'flexibility', 'sports', 'mixed')),
  difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  estimated_duration_minutes INTEGER,
  equipment_needed TEXT[], -- Array of equipment like 'dumbbells', 'barbell', etc.
  target_muscle_groups TEXT[], -- Array like 'chest', 'back', 'legs', etc.
  is_favorite BOOLEAN DEFAULT FALSE,
  is_public BOOLEAN DEFAULT FALSE, -- Allow sharing routines
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create routine_exercises table for exercises within routines
CREATE TABLE IF NOT EXISTS public.routine_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  routine_id UUID NOT NULL REFERENCES public.workout_routines(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL,
  exercise_type TEXT CHECK (exercise_type IN ('strength', 'cardio', 'flexibility', 'plyometric')),
  target_muscles TEXT[], -- Primary muscles targeted
  sets INTEGER,
  reps INTEGER,
  weight_kg DECIMAL(5,2),
  duration_seconds INTEGER,
  distance_meters INTEGER,
  rest_seconds INTEGER DEFAULT 60,
  instructions TEXT,
  order_index INTEGER NOT NULL, -- For drag-and-drop ordering
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create workout_sessions table to track completed routine workouts
CREATE TABLE IF NOT EXISTS public.workout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  routine_id UUID REFERENCES public.workout_routines(id) ON DELETE SET NULL,
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  start_time TIMESTAMP WITH TIME ZONE,
  end_time TIMESTAMP WITH TIME ZONE,
  total_duration_minutes INTEGER,
  calories_burned INTEGER,
  notes TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create session_exercises table to track individual exercise performance
CREATE TABLE IF NOT EXISTS public.session_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.workout_sessions(id) ON DELETE CASCADE,
  routine_exercise_id UUID REFERENCES public.routine_exercises(id) ON DELETE SET NULL,
  exercise_name TEXT NOT NULL,
  sets_completed INTEGER,
  reps_completed INTEGER,
  weight_used_kg DECIMAL(5,2),
  duration_seconds INTEGER,
  distance_meters INTEGER,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.workout_routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routine_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_exercises ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for workout_routines
CREATE POLICY "workout_routines_select_own_or_public" ON public.workout_routines 
  FOR SELECT USING (auth.uid() = user_id OR is_public = true);
CREATE POLICY "workout_routines_insert_own" ON public.workout_routines 
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "workout_routines_update_own" ON public.workout_routines 
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "workout_routines_delete_own" ON public.workout_routines 
  FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for routine_exercises
CREATE POLICY "routine_exercises_select_own" ON public.routine_exercises 
  FOR SELECT USING (
    auth.uid() = (SELECT user_id FROM public.workout_routines WHERE id = routine_id)
    OR (SELECT is_public FROM public.workout_routines WHERE id = routine_id) = true
  );
CREATE POLICY "routine_exercises_insert_own" ON public.routine_exercises 
  FOR INSERT WITH CHECK (
    auth.uid() = (SELECT user_id FROM public.workout_routines WHERE id = routine_id)
  );
CREATE POLICY "routine_exercises_update_own" ON public.routine_exercises 
  FOR UPDATE USING (
    auth.uid() = (SELECT user_id FROM public.workout_routines WHERE id = routine_id)
  );
CREATE POLICY "routine_exercises_delete_own" ON public.routine_exercises 
  FOR DELETE USING (
    auth.uid() = (SELECT user_id FROM public.workout_routines WHERE id = routine_id)
  );

-- Create RLS policies for workout_sessions
CREATE POLICY "workout_sessions_select_own" ON public.workout_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "workout_sessions_insert_own" ON public.workout_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "workout_sessions_update_own" ON public.workout_sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "workout_sessions_delete_own" ON public.workout_sessions FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for session_exercises
CREATE POLICY "session_exercises_select_own" ON public.session_exercises FOR SELECT USING (
  auth.uid() = (SELECT user_id FROM public.workout_sessions WHERE id = session_id)
);
CREATE POLICY "session_exercises_insert_own" ON public.session_exercises FOR INSERT WITH CHECK (
  auth.uid() = (SELECT user_id FROM public.workout_sessions WHERE id = session_id)
);
CREATE POLICY "session_exercises_update_own" ON public.session_exercises FOR UPDATE USING (
  auth.uid() = (SELECT user_id FROM public.workout_sessions WHERE id = session_id)
);
CREATE POLICY "session_exercises_delete_own" ON public.session_exercises FOR DELETE USING (
  auth.uid() = (SELECT user_id FROM public.workout_sessions WHERE id = session_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_workout_routines_user_id ON public.workout_routines(user_id);
CREATE INDEX IF NOT EXISTS idx_workout_routines_category ON public.workout_routines(category);
CREATE INDEX IF NOT EXISTS idx_routine_exercises_routine_id ON public.routine_exercises(routine_id);
CREATE INDEX IF NOT EXISTS idx_routine_exercises_order ON public.routine_exercises(routine_id, order_index);
CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_date ON public.workout_sessions(user_id, session_date);
CREATE INDEX IF NOT EXISTS idx_session_exercises_session_id ON public.session_exercises(session_id);

-- Insert sample workout routines
INSERT INTO public.workout_routines (user_id, name, description, category, difficulty, estimated_duration_minutes, equipment_needed, target_muscle_groups) VALUES
(auth.uid(), 'Push Day Power', 'Upper body pushing movements for strength and muscle building', 'strength', 'intermediate', 60, ARRAY['barbell', 'dumbbells', 'bench'], ARRAY['chest', 'shoulders', 'triceps']),
(auth.uid(), 'HIIT Cardio Blast', 'High-intensity interval training for fat burning and conditioning', 'cardio', 'advanced', 30, ARRAY['none'], ARRAY['full-body']),
(auth.uid(), 'Leg Day Destroyer', 'Complete lower body strength and power workout', 'strength', 'advanced', 75, ARRAY['barbell', 'dumbbells', 'leg-press'], ARRAY['quadriceps', 'hamstrings', 'glutes', 'calves']);

-- Insert sample exercises for Push Day Power routine
INSERT INTO public.routine_exercises (routine_id, exercise_name, exercise_type, target_muscles, sets, reps, rest_seconds, instructions, order_index) VALUES
((SELECT id FROM public.workout_routines WHERE name = 'Push Day Power' LIMIT 1), 'Barbell Bench Press', 'strength', ARRAY['chest', 'triceps', 'shoulders'], 4, 8, 120, 'Keep your back flat on the bench, lower the bar to your chest with control, then press up explosively.', 1),
((SELECT id FROM public.workout_routines WHERE name = 'Push Day Power' LIMIT 1), 'Overhead Press', 'strength', ARRAY['shoulders', 'triceps'], 3, 10, 90, 'Stand with feet shoulder-width apart, press the bar overhead while keeping your core tight.', 2),
((SELECT id FROM public.workout_routines WHERE name = 'Push Day Power' LIMIT 1), 'Incline Dumbbell Press', 'strength', ARRAY['chest', 'shoulders'], 3, 12, 90, 'Set bench to 30-45 degree incline, press dumbbells up and together at the top.', 3),
((SELECT id FROM public.workout_routines WHERE name = 'Push Day Power' LIMIT 1), 'Dips', 'strength', ARRAY['triceps', 'chest'], 3, 15, 60, 'Lower your body until your shoulders are below your elbows, then push back up.', 4);
