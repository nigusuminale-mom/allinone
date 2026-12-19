export function RestaurantCardSkeleton() {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm animate-pulse">
      <div className="h-40 bg-muted" />
      <div className="p-4">
        <div className="h-4 bg-muted rounded w-3/4 mb-2" />
        <div className="h-3 bg-muted rounded w-1/2 mb-3" />
        <div className="h-3 bg-muted rounded w-full mb-2" />
        <div className="h-3 bg-muted rounded w-full mb-3" />
        <div className="h-9 bg-muted rounded" />
      </div>
    </div>
  )
}

export function FoodCardSkeleton() {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm animate-pulse">
      <div className="h-48 bg-muted" />
      <div className="p-3">
        <div className="h-4 bg-muted rounded w-3/4 mb-2" />
        <div className="h-3 bg-muted rounded w-full mb-1" />
        <div className="h-3 bg-muted rounded w-2/3 mb-3" />
        <div className="h-3 bg-muted rounded w-1/3 mb-2" />
        <div className="flex gap-2">
          <div className="h-6 bg-muted rounded flex-1" />
        </div>
        <div className="h-9 bg-muted rounded mt-2" />
      </div>
    </div>
  )
}

export function HeroSkeleton() {
  return <div className="h-96 bg-muted rounded-2xl animate-pulse" />
}
