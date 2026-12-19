import React from 'react'
import { Star } from 'lucide-react'

interface StarRatingProps {
  rating: number
  readonly?: boolean
  onChange?: (rating: number) => void
}

export function StarRating({ rating, readonly = false, onChange }: StarRatingProps) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          onClick={() => !readonly && onChange?.(star)}
          className={readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110 transition'}
          type="button"
        >
          <Star
            className={`w-4 h-4 ${
              star <= Math.round(rating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-muted-foreground'
            }`}
          />
        </button>
      ))}
      <span className="text-sm text-muted-foreground ml-2">{rating.toFixed(1)}</span>
    </div>
  )
}
