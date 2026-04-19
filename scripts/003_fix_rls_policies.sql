-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;

DROP POLICY IF EXISTS "workouts_select_own" ON public.workouts;
DROP POLICY IF EXISTS "workouts_insert_own" ON public.workouts;
DROP POLICY IF EXISTS "workouts_update_own" ON public.workouts;
DROP POLICY IF EXISTS "workouts_delete_own" ON public.workouts;

DROP POLICY IF EXISTS "exercises_select_own" ON public.exercises;
DROP POLICY IF EXISTS "exercises_insert_own" ON public.exercises;
DROP POLICY IF EXISTS "exercises_update_own" ON public.exercises;
DROP POLICY IF EXISTS "exercises_delete_own" ON public.exercises;

DROP POLICY IF EXISTS "meals_select_own" ON public.meals;
DROP POLICY IF EXISTS "meals_insert_own" ON public.meals;
DROP POLICY IF EXISTS "meals_update_own" ON public.meals;
DROP POLICY IF EXISTS "meals_delete_own" ON public.meals;

DROP POLICY IF EXISTS "water_intake_select_own" ON public.water_intake;
DROP POLICY IF EXISTS "water_intake_insert_own" ON public.water_intake;
DROP POLICY IF EXISTS "water_intake_update_own" ON public.water_intake;
DROP POLICY IF EXISTS "water_intake_delete_own" ON public.water_intake;

-- Ensure RLS is enabled on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.water_intake ENABLE ROW LEVEL SECURITY;

-- Create fresh RLS policies for profiles
CREATE POLICY "Allow users to view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Allow users to insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Allow users to update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Allow users to delete their own profile" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- Create fresh RLS policies for workouts
CREATE POLICY "Allow users to view their own workouts" ON public.workouts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Allow users to insert their own workouts" ON public.workouts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow users to update their own workouts" ON public.workouts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Allow users to delete their own workouts" ON public.workouts FOR DELETE USING (auth.uid() = user_id);

-- Create fresh RLS policies for exercises
CREATE POLICY "Allow users to view their own exercises" ON public.exercises FOR SELECT USING (
  auth.uid() = (SELECT user_id FROM public.workouts WHERE id = workout_id)
);
CREATE POLICY "Allow users to insert their own exercises" ON public.exercises FOR INSERT WITH CHECK (
  auth.uid() = (SELECT user_id FROM public.workouts WHERE id = workout_id)
);
CREATE POLICY "Allow users to update their own exercises" ON public.exercises FOR UPDATE USING (
  auth.uid() = (SELECT user_id FROM public.workouts WHERE id = workout_id)
);
CREATE POLICY "Allow users to delete their own exercises" ON public.exercises FOR DELETE USING (
  auth.uid() = (SELECT user_id FROM public.workouts WHERE id = workout_id)
);

-- Create fresh RLS policies for meals
CREATE POLICY "Allow users to view their own meals" ON public.meals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Allow users to insert their own meals" ON public.meals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow users to update their own meals" ON public.meals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Allow users to delete their own meals" ON public.meals FOR DELETE USING (auth.uid() = user_id);

-- Create fresh RLS policies for water_intake
CREATE POLICY "Allow users to view their own water intake" ON public.water_intake FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Allow users to insert their own water intake" ON public.water_intake FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow users to update their own water intake" ON public.water_intake FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Allow users to delete their own water intake" ON public.water_intake FOR DELETE USING (auth.uid() = user_id);
