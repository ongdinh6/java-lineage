import { Check, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { coverColor } from '../components/shared'
import { articles, articlesOf, branches, depthOf, findArticle, getBranch, kinOf, shortTitle, t, type Article, type BranchId } from '../content'
import { ui, useLang, useTitle } from '../i18n'
import { useLearned } from '../store'

// Board geometry in px. Multiples of 24 so lines follow the ô ly grid.
const GUTTER = 96
const COL = 168
const GAP = 24
const GEN = 72
const HEAD = 48
const ITEM = 48
const ITEM_STEP = 60

const colX = (i: number) => GUTTER + i * (COL + GAP)
const headY = (id: BranchId) => depthOf(id) * GEN + 24
const BUS = GEN + 12
const itemY = (id: BranchId, row: number) => headY(id) + HEAD + 24 + row * ITEM_STEP

const maxDepth = Math.max(...branches.map((b) => depthOf(b.id)))
const width = colX(branches.length) - GAP + 24
const height = Math.max(...branches.map((b) => itemY(b.id, articlesOf(b.id).length))) + 12

const rootBranches = branches.map((b, i) => ({ b, i })).filter(({ b }) => !b.parent)
const firstRootX = colX(rootBranches[0].i) + COL / 2
const lastRootX = colX(rootBranches.at(-1)!.i) + COL / 2
const rootX = (firstRootX + lastRootX) / 2

const position = new Map<string, { x: number; y: number }>(
  branches.flatMap((b, i) => articlesOf(b.id).map((a, row) => [a.id, { x: colX(i), y: itemY(b.id, row) }] as const)),
)

/** Descent lines. Drawn once, they never change. */
const descent = [
  `M${rootX} ${HEAD + 24} V${BUS} M${firstRootX} ${BUS} H${lastRootX}`,
  ...rootBranches.map(({ b, i }) => `M${colX(i) + COL / 2} ${BUS} V${headY(b.id)}`),
  ...branches.flatMap((b, i) => {
    if (!b.parent) return []
    const parentIndex = branches.findIndex((other) => other.id === b.parent)
    return `M${colX(parentIndex) + COL} ${headY(b.parent) + HEAD / 2} H${colX(i) + COL / 2} V${headY(b.id)}`
  }),
  ...branches.map((b, i) => `M${colX(i) + COL / 2} ${headY(b.id) + HEAD} V${itemY(b.id, articlesOf(b.id).length - 1)}`),
].join(' ')

function kinPath(from: string, to: string) {
  const a = position.get(from)!
  const b = position.get(to)!
  const [left, right] = a.x <= b.x ? [a, b] : [b, a]
  const x1 = left.x + COL
  const x2 = right.x
  const y1 = left.y + ITEM / 2
  const y2 = right.y + ITEM / 2
  const bend = Math.max(24, (x2 - x1) / 2)
  return `M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`
}

export function TreePage() {
  const { tr } = useLang()
  useTitle(ui.tree)
  const [selected, setSelected] = useState<string | null>(null)
  const article = selected ? findArticle(selected) : undefined

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setSelected(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <h1>{tr(t('Gia phả kiến thức Java', 'The Java family tree'))}</h1>
      <p className="mt-3 max-w-[68ch] text-lg leading-relaxed text-muted">
        {tr(
          t(
            'Đường liền là quan hệ cha con: SOLID sinh ra từ OOP, Spring Boot sinh ra từ Spring. Chọn một bài để thấy họ hàng của nó ở nhánh khác, vì người phỏng vấn thường hỏi nối từ bài này sang bài kia.',
            'Solid lines show descent: SOLID comes from OOP, Spring Boot from Spring. Pick an article to see its relatives in other branches, because interviewers like to move from one to the next.',
          ),
        )}
      </p>

      <div className="mt-8 hidden overflow-x-auto rounded-lg border border-line bg-surface lg:block">
        <Board selected={selected} onSelect={setSelected} />
      </div>
      <div className="mt-8 lg:hidden">
        <NestedList parent={null} selected={selected} onSelect={setSelected} />
      </div>

      {article && <Details article={article} onSelect={setSelected} />}
    </div>
  )
}

interface SelectProps {
  selected: string | null
  onSelect: (id: string | null) => void
}

function Board({ selected, onSelect }: SelectProps) {
  const { tr } = useLang()
  const learned = useLearned()
  const kin = selected ? kinOf(selected).map((k) => k.article.id) : []

  return (
    <div className="oly relative mx-auto" style={{ width, height }}>
      <div className="absolute inset-y-0 left-[72px] w-px bg-red/50" aria-hidden />
      {Array.from({ length: maxDepth + 1 }, (_, gen) => (
        <div key={gen} className="absolute left-3 font-hand text-sm text-muted" style={{ top: gen * GEN + 34 }}>
          {tr(t('Đời', 'Gen'))} {gen + 1}
        </div>
      ))}

      <svg className="pointer-events-none absolute inset-0" width={width} height={height} aria-hidden>
        <path d={descent} fill="none" stroke="var(--accent)" strokeWidth="2" />
      </svg>

      <div
        className="absolute grid place-items-center rounded-md bg-accent font-hand text-lg text-on-accent"
        style={{ left: rootX - COL / 2, top: 24, width: COL, height: HEAD }}
      >
        Java
      </div>

      {branches.map((b, i) => {
        const items = articlesOf(b.id)
        return (
          <section key={b.id} aria-label={b.name}>
            <Link
              to={`/articles?branch=${b.id}`}
              className={`absolute flex items-center justify-center rounded-md px-2 text-center font-semibold text-white ${coverColor[b.id]}`}
              style={{ left: colX(i), top: headY(b.id), width: COL, height: HEAD }}
            >
              {b.name}
            </Link>
            {items.map((a, row) => (
              <button
                key={a.id}
                onClick={() => onSelect(selected === a.id ? null : a.id)}
                aria-pressed={selected === a.id}
                title={tr(a.title)}
                className={`absolute flex items-center gap-1 rounded-md border bg-surface px-2.5 text-left text-[13px] leading-snug font-medium transition-colors hover:border-accent ${
                  selected === a.id
                    ? 'border-accent ring-2 ring-accent'
                    : kin.includes(a.id)
                      ? 'border-red ring-1 ring-red'
                      : selected
                        ? 'border-line text-muted'
                        : 'border-line'
                }`}
                style={{ left: colX(i), top: itemY(b.id, row), width: COL, height: ITEM }}
              >
                <span className="line-clamp-2 flex-1">{tr(shortTitle(a))}</span>
                {learned.includes(a.id) && (
                  <Check size={18} strokeWidth={3.5} className="shrink-0 text-red" aria-label={tr(ui.learned)} />
                )}
              </button>
            ))}
          </section>
        )
      })}

      {selected && (
        <svg className="pointer-events-none absolute inset-0" width={width} height={height} aria-hidden>
          {kin.map((id) => (
            <path key={id} d={kinPath(selected, id)} fill="none" stroke="var(--red)" strokeWidth="2" strokeDasharray="6 5" />
          ))}
        </svg>
      )}
    </div>
  )
}

/** The same tree as an indented list, for narrow screens. */
function NestedList({ parent, selected, onSelect }: SelectProps & { parent: BranchId | null }) {
  const { tr } = useLang()
  const learned = useLearned()
  const kin = selected ? kinOf(selected).map((k) => k.article.id) : []

  return (
    <ul className={parent ? 'mt-4 space-y-6 border-l-2 border-accent pl-4' : 'space-y-8'}>
      {branches
        .filter((b) => b.parent === parent)
        .map((b) => (
          <li key={b.id}>
            <Link to={`/articles?branch=${b.id}`} className={`inline-flex min-h-11 items-center rounded-md px-4 font-semibold text-white ${coverColor[b.id]}`}>
              {b.name}
            </Link>
            <ul className="mt-1 border-l-2 border-line pl-2">
              {articlesOf(b.id).map((a) => (
                <li key={a.id}>
                  <button
                    onClick={() => onSelect(selected === a.id ? null : a.id)}
                    aria-pressed={selected === a.id}
                    className={`flex min-h-11 w-full items-center gap-2 rounded-md px-2 py-2 text-left ${
                      selected === a.id ? 'bg-accent text-on-accent' : kin.includes(a.id) ? 'font-semibold text-red' : ''
                    }`}
                  >
                    <span className="flex-1">{tr(a.title)}</span>
                    {learned.includes(a.id) && <Check size={18} strokeWidth={3.5} className="shrink-0" aria-label={tr(ui.learned)} />}
                  </button>
                </li>
              ))}
            </ul>
            {branches.some((child) => child.parent === b.id) && <NestedList parent={b.id} selected={selected} onSelect={onSelect} />}
          </li>
        ))}
    </ul>
  )
}

function Details({ article, onSelect }: { article: Article; onSelect: (id: string | null) => void }) {
  const { tr } = useLang()
  const kin = kinOf(article.id)
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    panel.current?.scrollIntoView({ block: 'nearest' })
  }, [article.id])

  return (
    <aside
      ref={panel}
      aria-live="polite"
      className="sticky bottom-3 z-20 mt-4 max-h-[45dvh] scroll-mb-3 overflow-y-auto rounded-lg border border-accent bg-surface p-4 pr-14 max-lg:shadow-lg max-lg:shadow-black/10 lg:relative lg:bottom-auto lg:max-h-none sm:p-5 sm:pr-16"
    >
      <button
        onClick={() => onSelect(null)}
        className="absolute top-2 right-2 grid size-11 place-items-center rounded-md text-muted hover:text-ink"
        aria-label={tr(t('Đóng', 'Close'))}
      >
        <X size={20} />
      </button>
      <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr] lg:gap-8">
        <div>
          <h2 className="text-lg">{tr(article.title)}</h2>
          <p className="mt-1 text-muted">{tr(article.summary)}</p>
          <Link to={`/articles/${article.id}`} className="link mt-2 inline-block">
            {tr(ui.read)}
          </Link>
        </div>
        <div>
          <h3 className="font-semibold">{tr(t('Họ hàng ở nhánh khác', 'Relatives in other branches'))}</h3>
          {kin.length ? (
            <ul className="mt-1 space-y-1">
              {kin.map(({ article: other, why }) => (
                <li key={other.id}>
                  <button className="text-left font-semibold text-red hover:underline" onClick={() => onSelect(other.id)}>
                    {tr(other.title)}
                  </button>
                  <span className="text-muted">
                    {' '}
                    ({getBranch(other.branch).name}). {tr(why)}.
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-muted">{tr(t('Bài này đứng riêng trong nhánh của nó.', 'This one stands alone in its branch.'))}</p>
          )}
        </div>
      </div>
    </aside>
  )
}

if (import.meta.env.DEV && position.size !== articles.length) throw new Error('Some articles have no place in the tree')
