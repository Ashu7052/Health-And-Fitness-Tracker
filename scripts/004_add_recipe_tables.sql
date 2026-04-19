-- Add recipe and meal planning tables for elite functionality

-- Create recipes table for storing recipe information
CREATE TABLE IF NOT EXISTS public.recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  ingredients JSONB NOT NULL, -- Array of ingredients with quantities
  instructions TEXT NOT NULL,
  prep_time_minutes INTEGER,
  cook_time_minutes INTEGER,
  servings INTEGER NOT NULL DEFAULT 1,
  calories_per_serving INTEGER NOT NULL,
  protein_per_serving DECIMAL(6,2),
  carbs_per_serving DECIMAL(6,2),
  fat_per_serving DECIMAL(6,2),
  image_url TEXT,
  tags TEXT[], -- Array of tags like 'high-protein', 'low-carb', etc.
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
  is_favorite BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create meal_plans table for weekly meal planning
CREATE TABLE IF NOT EXISTS public.meal_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipe_id UUID REFERENCES public.recipes(id) ON DELETE CASCADE,
  meal_id UUID REFERENCES public.meals(id) ON DELETE SET NULL,
  planned_date DATE NOT NULL,
  meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
  servings INTEGER NOT NULL DEFAULT 1,
  is_completed BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create recipe_ratings table for user feedback
CREATE TABLE IF NOT EXISTS public.recipe_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipe_id UUID NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, recipe_id)
);

-- Enable Row Level Security
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_ratings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for recipes
CREATE POLICY "recipes_select_own" ON public.recipes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "recipes_insert_own" ON public.recipes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "recipes_update_own" ON public.recipes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "recipes_delete_own" ON public.recipes FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for meal_plans
CREATE POLICY "meal_plans_select_own" ON public.meal_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "meal_plans_insert_own" ON public.meal_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "meal_plans_update_own" ON public.meal_plans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "meal_plans_delete_own" ON public.meal_plans FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for recipe_ratings
CREATE POLICY "recipe_ratings_select_own" ON public.recipe_ratings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "recipe_ratings_insert_own" ON public.recipe_ratings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "recipe_ratings_update_own" ON public.recipe_ratings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "recipe_ratings_delete_own" ON public.recipe_ratings FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_recipes_user_id ON public.recipes(user_id);
CREATE INDEX IF NOT EXISTS idx_recipes_tags ON public.recipes USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_meal_plans_user_date ON public.meal_plans(user_id, planned_date);
CREATE INDEX IF NOT EXISTS idx_meal_plans_recipe_id ON public.meal_plans(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_ratings_recipe_id ON public.recipe_ratings(recipe_id);

-- Insert some sample recipes for demonstration
INSERT INTO public.recipes (user_id, name, description, ingredients, instructions, prep_time_minutes, cook_time_minutes, servings, calories_per_serving, protein_per_serving, carbs_per_serving, fat_per_serving, tags, difficulty) VALUES
(auth.uid(), 'Grilled Chicken Breast', 'High-protein, low-carb meal perfect for muscle building', 
 '[{"name": "Chicken breast", "amount": "200g"}, {"name": "Olive oil", "amount": "1 tbsp"}, {"name": "Salt", "amount": "1 tsp"}, {"name": "Black pepper", "amount": "1/2 tsp"}, {"name": "Garlic powder", "amount": "1 tsp"}]',
 '1. Season chicken breast with salt, pepper, and garlic powder. 2. Heat olive oil in a pan over medium-high heat. 3. Cook chicken for 6-7 minutes per side until internal temperature reaches 165°F. 4. Let rest for 5 minutes before serving.',
 10, 15, 1, 350, 45.0, 2.0, 12.0, ARRAY['high-protein', 'low-carb', 'keto-friendly'], 'easy'),

(auth.uid(), 'Quinoa Power Bowl', 'Nutrient-dense bowl with complete proteins and healthy fats',
 '[{"name": "Quinoa", "amount": "1 cup cooked"}, {"name": "Black beans", "amount": "1/2 cup"}, {"name": "Avocado", "amount": "1/2 medium"}, {"name": "Cherry tomatoes", "amount": "1/2 cup"}, {"name": "Spinach", "amount": "2 cups"}, {"name": "Lemon juice", "amount": "2 tbsp"}, {"name": "Olive oil", "amount": "1 tbsp"}]',
 '1. Cook quinoa according to package instructions. 2. Arrange spinach in a bowl. 3. Top with quinoa, black beans, sliced avocado, and cherry tomatoes. 4. Drizzle with lemon juice and olive oil. 5. Season with salt and pepper to taste.',
 15, 0, 1, 520, 18.0, 65.0, 22.0, ARRAY['vegetarian', 'high-fiber', 'complete-protein'], 'easy');
