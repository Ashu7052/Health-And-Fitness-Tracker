"use client"

import { useState, useEffect } from "react"
import { Search, Filter, Star, Clock, Users, ChefHat } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createBrowserClient } from "@supabase/ssr"

interface Recipe {
  id: string
  name: string
  description: string
  ingredients: Array<{ name: string; amount: string }>
  instructions: string
  prep_time_minutes: number
  cook_time_minutes: number
  servings: number
  calories_per_serving: number
  protein_per_serving: number
  carbs_per_serving: number
  fat_per_serving: number
  image_url?: string
  tags: string[]
  difficulty: "easy" | "medium" | "hard"
  is_favorite: boolean
}

export function RecipeSearch() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTag, setSelectedTag] = useState<string>("all")
  const [difficulty, setDifficulty] = useState<string>("all")
  const [loading, setLoading] = useState(true)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchRecipes()
  }, [])

  const fetchRecipes = async () => {
    try {
      const { data, error } = await supabase.from("recipes").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setRecipes(data || [])
    } catch (error) {
      console.error("Error fetching recipes:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesSearch =
      recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipe.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesTag = selectedTag === "all" || recipe.tags.includes(selectedTag)
    const matchesDifficulty = difficulty === "all" || recipe.difficulty === difficulty

    return matchesSearch && matchesTag && matchesDifficulty
  })

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "hard":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-muted rounded w-3/4"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-20 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search recipes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedTag} onValueChange={setSelectedTag}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by tag" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tags</SelectItem>
            <SelectItem value="high-protein">High Protein</SelectItem>
            <SelectItem value="low-carb">Low Carb</SelectItem>
            <SelectItem value="vegetarian">Vegetarian</SelectItem>
            <SelectItem value="keto-friendly">Keto Friendly</SelectItem>
            <SelectItem value="high-fiber">High Fiber</SelectItem>
          </SelectContent>
        </Select>
        <Select value={difficulty} onValueChange={setDifficulty}>
          <SelectTrigger className="w-full sm:w-32">
            <SelectValue placeholder="Difficulty" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Recipe Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecipes.map((recipe) => (
          <Card key={recipe.id} className="elite-card group cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg font-semibold line-clamp-2">{recipe.name}</CardTitle>
                {recipe.is_favorite && <Star className="h-5 w-5 text-yellow-500 fill-current" />}
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">{recipe.description}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Recipe Stats */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{recipe.prep_time_minutes + recipe.cook_time_minutes}m</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {recipe.servings} serving{recipe.servings > 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              {/* Nutrition Info */}
              <div className="grid grid-cols-4 gap-2 text-xs">
                <div className="text-center p-2 bg-muted rounded">
                  <div className="font-semibold">{recipe.calories_per_serving}</div>
                  <div className="text-muted-foreground">cal</div>
                </div>
                <div className="text-center p-2 bg-muted rounded">
                  <div className="font-semibold">{recipe.protein_per_serving}g</div>
                  <div className="text-muted-foreground">protein</div>
                </div>
                <div className="text-center p-2 bg-muted rounded">
                  <div className="font-semibold">{recipe.carbs_per_serving}g</div>
                  <div className="text-muted-foreground">carbs</div>
                </div>
                <div className="text-center p-2 bg-muted rounded">
                  <div className="font-semibold">{recipe.fat_per_serving}g</div>
                  <div className="text-muted-foreground">fat</div>
                </div>
              </div>

              {/* Tags and Difficulty */}
              <div className="flex flex-wrap gap-2">
                <Badge className={getDifficultyColor(recipe.difficulty)}>
                  <ChefHat className="h-3 w-3 mr-1" />
                  {recipe.difficulty}
                </Badge>
                {recipe.tags.slice(0, 2).map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag.replace("-", " ")}
                  </Badge>
                ))}
                {recipe.tags.length > 2 && (
                  <Badge variant="outline" className="text-xs">
                    +{recipe.tags.length - 2}
                  </Badge>
                )}
              </div>

              <Button className="w-full bg-transparent" variant="outline">
                View Recipe
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredRecipes.length === 0 && (
        <div className="text-center py-12">
          <ChefHat className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No recipes found</h3>
          <p className="text-muted-foreground">Try adjusting your search terms or filters</p>
        </div>
      )}
    </div>
  )
}
