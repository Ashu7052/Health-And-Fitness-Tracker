import { RecipeSearch } from "@/components/recipe-search"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default function RecipesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Recipe Library</h1>
          <p className="text-muted-foreground">Discover and save healthy recipes tailored to your fitness goals</p>
        </div>
        <Button className="hero-gradient text-white">
          <Plus className="h-4 w-4 mr-2" />
          Add Recipe
        </Button>
      </div>

      <RecipeSearch />
    </div>
  )
}
