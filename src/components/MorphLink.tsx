import type { MouseEvent, ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Link, useNavigate } from 'react-router'

/* Link con passaggio morbido fra due schermate (View Transitions del browser): l'elemento che
   ha lo stesso view-transition-name nelle due schermate (qui l'anteprima della lezione e il
   video del player) si sposta e si allarga al suo posto, il resto sfuma. Dove il browser non
   lo supporta, o con «riduci movimento», è un link normale. `play` chiede al player di partire
   da solo: il tocco sull'anteprima vale già come «play» (David, 21 dic: «transizione tra
   anteprima e video più smooth»). */
type Props = { to: string; className?: string; play?: boolean; 'aria-label'?: string; children: ReactNode }

export function MorphLink({ to, className, play = false, children, ...rest }: Props) {
  const navigate = useNavigate()
  const state = play ? { play: true } : undefined
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    document.startViewTransition(() => {
      flushSync(() => navigate(to, { state }))
    })
  }
  return (
    <Link to={to} state={state} className={className} onClick={onClick} {...rest}>
      {children}
    </Link>
  )
}
