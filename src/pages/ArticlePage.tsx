import { Link, useParams } from 'react-router-dom'
import { BranchTag, CodeBlock, LearnedToggle, QuestionCard, Rich } from '../components/shared'
import { articles, findArticle, getBranch, kinOf, t, type Article } from '../content'
import { ui, useLang, useTitle } from '../i18n'
import { NotFoundPage } from './NotFoundPage'

export function ArticlePage() {
  const article = findArticle(useParams().id ?? '')
  // The key resets the question card when moving between articles.
  return article ? <ArticleView key={article.id} article={article} /> : <NotFoundPage />
}

function ArticleView({ article }: { article: Article }) {
  const { tr } = useLang()
  useTitle(article.title)
  const branch = getBranch(article.branch)
  const index = articles.indexOf(article)
  const previous = articles[index - 1]
  const next = articles[index + 1]
  const kin = kinOf(article.id)

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-4 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <article className="min-w-0 border-red/50 sm:border-l-2 sm:pl-8">
        <div className="flex flex-wrap items-center gap-3">
          <Link to={`/articles?branch=${branch.id}`}>
            <BranchTag branch={branch} />
          </Link>
          {article.weight === 'must' && <span className="text-sm font-semibold text-red">{tr(ui.must)}</span>}
        </div>
        <h1 className="mt-4">{tr(article.title)}</h1>
        <p className="mt-4 max-w-[65ch] text-xl leading-relaxed text-muted">{tr(article.summary)}</p>

        <div className="max-w-[68ch] text-[1.0625rem] leading-[1.75]">
          {article.sections.map((section) => (
            <section key={section.h.en}>
              <h2 className="mt-10 mb-3">{tr(section.h)}</h2>
              <p>
                <Rich text={tr(section.p)} />
              </p>
            </section>
          ))}
        </div>

        <div className="mt-8 max-w-3xl">
          <CodeBlock code={article.code} />
        </div>

        <section className="mt-8 max-w-[68ch] rounded-lg border border-red/50 p-5">
          <h2 className="text-lg text-red">{tr(t('Chỗ dễ mất điểm', 'Where people lose points'))}</h2>
          <p className="mt-2 leading-relaxed">
            <Rich text={tr(article.trap)} />
          </p>
        </section>

        <section className="mt-12 max-w-3xl">
          <h2 className="mb-4">{tr(t('Người phỏng vấn sẽ hỏi', 'What the interviewer asks'))}</h2>
          <QuestionCard question={article.question} />
        </section>

        <div className="mt-8">
          <LearnedToggle id={article.id} />
        </div>

        <nav className="mt-12 grid gap-4 border-t border-line pt-6 sm:grid-cols-2" aria-label={tr(t('Bài trước và sau', 'Previous and next'))}>
          <div>
            {previous && (
              <Link to={`/articles/${previous.id}`} className="group block">
                <span className="text-sm text-muted">{tr(t('Bài trước', 'Previous'))}</span>
                <span className="block font-semibold group-hover:text-accent">{tr(previous.title)}</span>
              </Link>
            )}
          </div>
          <div className="sm:text-right">
            {next && (
              <Link to={`/articles/${next.id}`} className="group block">
                <span className="text-sm text-muted">{tr(t('Bài sau', 'Next'))}</span>
                <span className="block font-semibold group-hover:text-accent">{tr(next.title)}</span>
              </Link>
            )}
          </div>
        </nav>
      </article>

      <aside className="self-start lg:sticky lg:top-24">
        <h2 className="text-lg">{tr(ui.kin)}</h2>
        <p className="mt-1 text-sm text-muted">
          {['Java', ...(branch.parent ? lineage(branch.parent) : []), branch.name].join(' → ')}
        </p>
        {kin.length > 0 && (
          <ul className="mt-4 space-y-4">
            {kin.map(({ article: other, why }) => (
              <li key={other.id}>
                <Link to={`/articles/${other.id}`} className="font-semibold text-accent hover:underline">
                  {tr(other.title)}
                </Link>
                <p className="text-sm leading-relaxed text-muted">{tr(why)}.</p>
              </li>
            ))}
          </ul>
        )}
        <Link to="/tree" className="link mt-6 inline-block">
          {tr(t('Xem trên gia phả', 'See the family tree'))}
        </Link>
      </aside>
    </div>
  )
}

/** Branch names from the oldest ancestor down to `id`. */
function lineage(id: Parameters<typeof getBranch>[0]): string[] {
  const { name, parent } = getBranch(id)
  return [...(parent ? lineage(parent) : []), name]
}
