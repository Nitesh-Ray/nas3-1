import { Brain, Database, FileSpreadsheet, LayoutDashboard, Server, Wrench } from 'lucide-react'
import type { ReactNode } from 'react'
import PageHeader from '../components/PageHeader'
import Reveal from '../components/Reveal'
import { Badge } from '../components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { GLOSSARY } from '../lib/glossary'

const PIPELINE: { icon: ReactNode; title: string; text: string; tags: string[] }[] = [
  {
    icon: <FileSpreadsheet className="h-6 w-6" />,
    title: '1 · Source data',
    text: 'The MoSPI National Accounts CSV: annual and quarterly, with two base years (2011-12 and 2022-23).',
    tags: ['CSV', 'pandas'],
  },
  {
    icon: <Wrench className="h-6 w-6" />,
    title: '2 · ETL',
    text: 'The file\'s SHA-256 (same file again = skipped), duplicates removed, missing values kept as NULL (not 0), and anomalies flagged with the IQR rule.',
    tags: ['Idempotent', 'IQR anomaly', 'Audit log'],
  },
  {
    icon: <Database className="h-6 w-6" />,
    title: '3 · Database',
    text: 'Postgres (or SQLite). Every row is linked to its ingestion run, so the source of every number can be traced.',
    tags: ['PostgreSQL', 'SQLAlchemy 2', 'Provenance'],
  },
  {
    icon: <Server className="h-6 w-6" />,
    title: '4 · API',
    text: 'FastAPI: REST for data, GraphQL for the KPI query and the live WebSocket subscription.',
    tags: ['FastAPI', 'GraphQL', 'WebSocket'],
  },
  {
    icon: <Brain className="h-6 w-6" />,
    title: '5 · Forecast',
    text: 'Quarterly GDP forecast with Prophet (with a confidence band) and a backtest for accuracy (MAE, RMSE, MAPE).',
    tags: ['Prophet', 'Backtest'],
  },
  {
    icon: <LayoutDashboard className="h-6 w-6" />,
    title: '6 · Frontend',
    text: 'React + TypeScript, Recharts, React Query, Tailwind v4, GSAP animations, Radix (shadcn-style) components.',
    tags: ['React 19', 'Recharts', 'GSAP'],
  },
]

const SKILLS: { area: string; points: string[] }[] = [
  {
    area: 'Data engineering',
    points: ['Idempotent ETL with file hashing', 'Data quality: dedupe, NULL handling, anomaly flagging', 'Audit trail and data provenance'],
  },
  {
    area: 'Backend',
    points: ['FastAPI REST + Strawberry GraphQL', 'WebSocket subscriptions (live feed)', 'SQLAlchemy 2, Postgres / SQLite switch via env'],
  },
  {
    area: 'ML / Time series',
    points: ['Prophet with fiscal-quarter handling', 'Time-correct backtesting (no shuffling)', 'MAE / RMSE / MAPE reporting'],
  },
  {
    area: 'Frontend',
    points: ['React Query server-state, typed API client', 'Accessible Radix components, reduced-motion support', 'Responsive dark/light design system'],
  },
  {
    area: 'DevOps & testing',
    points: ['Multi-stage Dockerfile, docker compose (Postgres)', 'pytest (ETL + API) and Vitest', 'Deploy: Neon + Render + Vercel'],
  },
]

export default function Learn() {
  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="005 / Learn"
        title={<>LEARN <span className="bg-volt px-2 text-black">THE BASICS</span></>}
        subtitle="Plain-language economics terms and how this project is built. Read the terms first and the dashboard will make sense."
        chibi="thumbsup"
      />

      <Tabs defaultValue="basics">
        <TabsList>
          <TabsTrigger value="basics">Economics basics</TabsTrigger>
          <TabsTrigger value="built">How it is built</TabsTrigger>
          <TabsTrigger value="skills">Skills shown</TabsTrigger>
        </TabsList>

        <TabsContent value="basics">
          <div className="grid gap-6 md:grid-cols-2">
            {Object.values(GLOSSARY).map((g, i) => (
              <Reveal key={g.term} delay={Math.min(i * 0.03, 0.3)} className="h-full">
                <article className="h-full border-[3px] border-line bg-paper p-5 shadow-[6px_6px_0_var(--line)]">
                  <h3 className="mb-2 font-display text-base uppercase leading-snug">{g.term}</h3>
                  <p className="mb-2 text-sm font-semibold">{g.short}</p>
                  <p className="text-sm leading-relaxed text-muted">{g.long}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="built">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {PIPELINE.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.05} className="h-full">
                <article className="flex h-full flex-col gap-4 border-[3px] border-line bg-paper p-5 shadow-[6px_6px_0_var(--line)]">
                  <span className="grid h-12 w-12 place-items-center border-[3px] border-line bg-volt text-black">{p.icon}</span>
                  <h3 className="font-display text-lg uppercase">{p.title}</h3>
                  <p className="flex-1 text-sm leading-relaxed text-muted">{p.text}</p>
                  <div className="flex flex-wrap gap-2">
                    {p.tags.map((t) => (
                      <Badge key={t} variant="cobalt">{t}</Badge>
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="skills">
          <div className="grid gap-6 md:grid-cols-2">
            {SKILLS.map((s, i) => (
              <Reveal key={s.area} delay={i * 0.05} className="h-full">
                <article className="h-full border-[3px] border-line bg-paper p-5 shadow-[6px_6px_0_var(--line)]">
                  <Badge variant="ink" className="mb-3">{s.area}</Badge>
                  <ul className="list-disc space-y-1.5 pl-5 text-sm">
                    {s.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
