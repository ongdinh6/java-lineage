import { Search } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArticleRow, BranchTag } from '../components/shared'
import { articles, branches, getBranch, t, type Article } from '../content'
import { ui, useLang, useTitle } from '../i18n'

/** Lowercase without Vietnamese marks, so "da luong" finds "Đa luồng". */
const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase()

const searchText = new Map(
  articles.map((a) => {
    const texts = [a.title, a.summary, a.question.q, ...a.sections.flatMap((s) => [s.h, s.p])]
    return [a.id, plain([getBranch(a.branch).name, ...texts.flatMap((x) => [x.vi, x.en])].join(' '))]
  }),
)

const matches = (a: Article, query: string) =>
  plain(query)
    .split(/\s+/)
    .every((word) => searchText.get(a.id)!.includes(word))

export function ArticlesPage() {
  const { tr } = useLang()
  useTitle(ui.articles)
  const [params, setParams] = useSearchParams()
  // Local state, because URL updates arrive late and would break Vietnamese input methods.
  const [query, setQuery] = useState(params.get('q') ?? '')
  const branch = params.get('branch')
  const found = articles.filter((a) => (!branch || a.branch === branch) && matches(a, query))

  const update = (key: string, value: string | null) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )

  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
      <h1>{tr(ui.articles)}</h1>
      <div className="relative mt-6">
        <Search size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            update('q', event.target.value)
          }}
          aria-label={tr(t('Tìm bài viết', 'Search articles'))}
          placeholder={tr(t('Tìm bài viết, ví dụ: hashmap, rollback, đa luồng', 'Search articles, e.g. hashmap, rollback, threads'))}
          className="h-12 w-full rounded-md border border-line bg-surface pr-4 pl-12 placeholder:text-muted"
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={tr(t('Lọc theo nhánh', 'Filter by branch'))}>
        <Filter active={!branch} onClick={() => update('branch', null)}>
          {tr(t('Tất cả', 'All'))}
        </Filter>
        {branches.map((b) => (
          <Filter key={b.id} active={branch === b.id} onClick={() => update('branch', b.id)}>
            {b.name}
          </Filter>
        ))}
      </div>

      <p className="mt-6 text-muted" role="status">
        {found.length} {tr(found.length === 1 ? t('bài', 'article') : t('bài', 'articles'))}
      </p>
      {found.length ? (
        <div className="mt-2 border-t border-line">
          {found.map((a) => (
            <ArticleRow key={a.id} article={a}>
              <span className="hidden shrink-0 sm:block">
                <BranchTag branch={getBranch(a.branch)} />
              </span>
            </ArticleRow>
          ))}
        </div>
      ) : (
        <div className="mt-4">
          <p>{tr(t('Không có bài nào khớp. Thử từ khóa ngắn hơn hoặc bỏ bộ lọc.', 'Nothing matches. Try a shorter keyword or clear the filters.'))}</p>
          <button className="btn-quiet mt-4" onClick={() => {
              setQuery('')
              setParams({}, { replace: true })
            }}>
            {tr(t('Bỏ bộ lọc', 'Clear filters'))}
          </button>
        </div>
      )}
    </div>
  )
}

function Filter({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-11 rounded-md border px-4 font-medium ${
        active ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface hover:border-accent'
      }`}
    >
      {children}
    </button>
  )
}
