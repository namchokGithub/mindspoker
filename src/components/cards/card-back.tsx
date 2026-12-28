import type { ComponentProps } from 'react'

import { getCardPictureUrl } from '@/components/cards/card-pictures'
import { cn } from '@/lib/utils'

/** The parent sets the width, and the accessible name when the card matters. */
export function CardBack({ className, style }: Pick<ComponentProps<'img'>, 'className' | 'style'>) {
  return (
    <img
      src={getCardPictureUrl('back')}
      alt=""
      draggable={false}
      style={style}
      className={cn('block aspect-5/7 w-full', className)}
    />
  )
}
