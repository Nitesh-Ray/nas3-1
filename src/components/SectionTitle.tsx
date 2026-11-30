// Page ke andar sections ka label, jaise "01 / Size & growth"
export default function SectionTitle({ no, children }: { no: string; children: string }) {
  return (
    <div className="mb-8 mt-4 flex items-center gap-4 border-b-[3px] border-line pb-3 font-mono text-xs font-bold uppercase tracking-[0.15em]">
      <span className="bg-ink px-2 py-1 text-paper">{no}</span>
      {children}
    </div>
  )
}
