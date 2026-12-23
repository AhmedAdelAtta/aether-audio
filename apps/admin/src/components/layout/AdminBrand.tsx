import { AudioLines } from 'lucide-react'
import { Link } from 'react-router'

export function AdminBrand() {
  return (
    <Link to="/" aria-label="AETHER Admin home" className="flex items-center gap-3 overflow-hidden">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#c5f547] text-[#111111]">
        <AudioLines className="size-5" />
      </div>

      <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
        <span className="font-display text-base font-bold tracking-[0.2em]">AETHER</span>

        <span className="mt-1 text-[10px] font-medium uppercase tracking-widest text-sidebar-foreground/50">
          Admin console
        </span>
      </div>
    </Link>
  )
}
