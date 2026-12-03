import { Check, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { articlesOf, t, type Article, type Branch, type BranchId, type L, type Question } from '../content'
import { ui, useLang } from '../i18n'
import { toggleLearned, useLearned } from '../store'

/** Full class names so Tailwind can find them. */
export const coverColor: Record<BranchId, string> = {
  core: 'bg-core',
  oop: 'bg-oop',
  solid: 'bg-solid',
  patterns: 'bg-patterns',
  spring: 'bg-spring',
  boot: 'bg-boot',
}

/** Renders `backticked` parts as inline code. */
export function Rich({ text }: { text: string }) {
  return text.split('`').map((part, i) =>
    i % 2 ? (
      <code key={i} className="rounded bg-soft px-1 py-0.5 font-mono text-[0.88em] break-words">
        {part}
      </code>
    ) : (
      part
    ),
  )
}

const JAVA =
  /(?<comment>\/\/.*|\/\*[\s\S]*?\*\/)|(?<string>"(?:\\.|[^"\\])*")|(?<annotation>@\w+)|\b(?<keyword>abstract|assert|catch|class|extends|final|finally|implements|import|int|interface|long|new|null|private|protected|public|record|return|static|this|throw|throws|try|var|void)\b/g

const tokenStyle: Record<string, string> = {
  comment: 'text-muted italic',
  string: 'text-red',
  annotation: 'text-accent',
  keyword: 'font-semibold text-accent',
}

export function CodeBlock({ code }: { code: string }) {
  const parts = []
  let last = 0
  for (const match of code.matchAll(JAVA)) {
    const kind = Object.entries(match.groups!).find(([, value]) => value !== undefined)![0]
    parts.push(code.slice(last, match.index))
    parts.push(
      <span key={match.index} className={tokenStyle[kind]}>
        {match[0]}
      </span>,
    )
    last = match.index + match[0].length
  }
  parts.push(code.slice(last))

  return (
    <pre tabIndex={0} className="overflow-x-auto rounded-md border border-line bg-soft p-4 font-mono text-sm leading-relaxed">
      <code>{parts}</code>
    </pre>
  )
}

export function BranchTag({ branch }: { branch: Branch }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-sm font-medium text-white ${coverColor[branch.id]}`}>
      {branch.name}
    </span>
  )
}

export function LearnedToggle({ id }: { id: string }) {
  const { tr } = useLang()
  const done = useLearned().includes(id)
  return (
    <button onClick={() => toggleLearned(id)} aria-pressed={done} className={done ? 'btn-quiet text-red' : 'btn-quiet'}>
      <Check size={18} strokeWidth={3} className={done ? '' : 'opacity-30'} />
      {tr(done ? ui.learned : ui.markLearned)}
    </button>
  )
}

/** A school notebook with its name label. */
export function Notebook({ branch }: { branch: Branch }) {
  const { tr } = useLang()
  const learned = useLearned()
  const items = articlesOf(branch.id)
  const done = items.filter((a) => learned.includes(a.id)).length

  return (
    <Link
      to={`/articles?branch=${branch.id}`}
      className={`group relative flex aspect-[3/4] flex-col overflow-hidden rounded-r-lg rounded-l-sm p-4 pl-7 text-white transition-transform hover:-translate-y-1 ${coverColor[branch.id]}`}
    >
      <span className="absolute inset-y-0 left-0 w-3 bg-black/25" aria-hidden />
      <span className="flex min-h-28 flex-col items-center justify-center rounded border-2 border-double border-[#211a47]/50 bg-white px-2 py-3 text-center text-[#211a47]">
        <span className="font-hand text-sm leading-loose">{branch.name}</span>
        <span className="mt-2 text-sm">
          {done}/{items.length} {tr(t('bài đã thuộc', 'learned'))}
        </span>
      </span>
      <span className="mt-auto text-sm leading-snug">{tr(branch.blurb)}</span>
    </Link>
  )
}

export function ArticleRow({ article, children }: { article: Article; children?: React.ReactNode }) {
  const { tr } = useLang()
  const done = useLearned().includes(article.id)
  return (
    <Link to={`/articles/${article.id}`} className="group flex items-start gap-3 border-b border-line py-4">
      <span className="mt-1 grid size-5 shrink-0 place-items-center">
        {done ? (
          <Check size={20} strokeWidth={3} className="text-red" aria-label={tr(ui.learned)} />
        ) : (
          <ChevronRight size={18} className="text-muted" aria-hidden />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold group-hover:text-accent">{tr(article.title)}</span>
        <span className="mt-1 block text-muted">{tr(article.summary)}</span>
      </span>
      {children}
    </Link>
  )
}

interface PointListProps {
  points: L[]
  ticked: number[]
  onChange: (ticked: number[]) => void
  lang?: 'vi' | 'en'
}

/** The ideas an answer should contain, ticked in red pen. */
export function PointList({ points, ticked, onChange, lang }: PointListProps) {
  const ctx = useLang()
  const language = lang ?? ctx.lang
  return (
    <ul className="space-y-1" lang={language}>
      {points.map((point, i) => {
        const on = ticked.includes(i)
        return (
          <li key={i}>
            <label className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-2 hover:bg-soft has-focus-visible:outline-2 has-focus-visible:outline-accent">
              <input
                type="checkbox"
                className="sr-only"
                checked={on}
                onChange={() => onChange(on ? ticked.filter((n) => n !== i) : [...ticked, i])}
              />
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-sm border border-muted bg-surface" aria-hidden>
                {on && <Check size={24} strokeWidth={3.5} className="-mt-2 ml-1 shrink-0 text-red" />}
              </span>
              <span>
                <Rich text={point[language]} />
              </span>
            </label>
          </li>
        )
      })}
    </ul>
  )
}

export function FollowUp({ followUp, lang }: { followUp: Question['followUp']; lang?: 'vi' | 'en' }) {
  const ctx = useLang()
  const language = lang ?? ctx.lang
  return (
    <details className="rounded-md bg-soft px-4 py-3">
      <summary className="font-semibold">
        {ctx.tr(ui.followUp)}: <span className="font-normal" lang={language}>{followUp.q[language]}</span>
      </summary>
      <p className="mt-2" lang={language}>
        <Rich text={followUp.a[language]} />
      </p>
    </details>
  )
}

/** One interview question to try on the spot: think, reveal, tick. */
export function QuestionCard({ question }: { question: Omit<Question, 'id'> }) {
  const { tr } = useLang()
  const [open, setOpen] = useState(false)
  const [ticked, setTicked] = useState<number[]>([])

  return (
    <div className="rounded-lg border border-line bg-surface p-5 sm:p-6">
      <p className="text-xl leading-snug font-semibold text-pretty">{tr(question.q)}</p>
      {open ? (
        <>
          <p className="mt-4 mb-2 text-muted">
            {tr(t('Đánh dấu những ý bạn đã nghĩ tới:', 'Tick the ideas you had in mind:'))}{' '}
            <span className="font-semibold text-red tabular-nums">
              {ticked.length}/{question.points.length}
            </span>
          </p>
          <PointList points={question.points} ticked={ticked} onChange={setTicked} />
          <div className="mt-4">
            <FollowUp followUp={question.followUp} />
          </div>
        </>
      ) : (
        <>
          <p className="mt-3 text-muted">
            {tr(t('Thử trả lời thành tiếng trong hai phút, rồi mở các ý cần có.', 'Answer out loud for two minutes, then reveal what to cover.'))}
          </p>
          <button className="btn-quiet mt-5" onClick={() => setOpen(true)}>
            {tr(t('Xem các ý cần có', 'Show what to cover'))}
          </button>
        </>
      )}
    </div>
  )
}
