import { Info } from 'lucide-react'
import { GLOSSARY, type GlossaryKey } from '../lib/glossary'
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip'

// Chhota (i) icon: hover/focus par term ka matlab. Recruiter ko bina Google kiye samajh aaye.
export default function InfoTip({ term }: { term: GlossaryKey }) {
  const g = GLOSSARY[term]
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`${g.term}: kya hai?`}
          className="ml-1.5 inline-flex align-middle text-muted transition-colors hover:text-cobalt"
        >
          <Info className="h-4 w-4" />
        </button>
      </TooltipTrigger>
      <TooltipContent>
        <b className="mb-1 block">{g.term}</b>
        {g.short}
      </TooltipContent>
    </Tooltip>
  )
}
