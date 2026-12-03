import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { coverColor } from '../components/shared'
import { articles, findArticle, roadmap, t } from '../content'
import { ui, useLang, useTitle } from '../i18n'
import { toggleLearned, useLearned } from '../store'

const dayNames = [t('Thứ hai', 'Monday'), t('Thứ ba', 'Tuesday'), t('Thứ tư', 'Wednesday'), t('Thứ năm', 'Thursday'), t('Thứ sáu', 'Friday'), t('Thứ bảy', 'Saturday')]

export function RoadmapPage() {
  const { tr } = useLang()
  const learned = useLearned()
  useTitle(ui.roadmap)
  const done = articles.filter((a) => learned.includes(a.id)).length

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <h1>{tr(t('Thời khóa biểu bốn tuần', 'A four-week timetable'))}</h1>
      <p className="mt-3 max-w-[68ch] text-lg leading-relaxed text-muted">
        {tr(
          t(
            'Mỗi ngày một hoặc hai bài, theo thứ tự từ gốc tới ngành. Thứ bảy phỏng vấn thử để biết tuần vừa rồi còn hổng chỗ nào. Chủ nhật nghỉ.',
            'One or two articles a day, from root to branch. Saturday is a mock interview to find the gaps in your week. Sunday is for rest.',
          ),
        )}
      </p>
      <div className="mt-6 max-w-md">
        <label htmlFor="progress" className="font-semibold">
          {tr(t(`Đã thuộc ${done} trên ${articles.length} bài`, `${done} of ${articles.length} articles learned`))}
        </label>
        <progress
          id="progress"
          value={done}
          max={articles.length}
          className="mt-2 block h-2 w-full appearance-none overflow-hidden rounded-full bg-line [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-accent"
        />
      </div>

      <ol className="mt-10 space-y-10">
        {roadmap.map((week, w) => (
          <li key={w}>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2>
                {tr(t('Tuần', 'Week'))} {w + 1}: {tr(week.title)}
              </h2>
              <p className="text-muted">{tr(week.goal)}</p>
            </div>
            <ol className="mt-4 grid overflow-hidden rounded-lg border border-line bg-line gap-px sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
              {week.days.map((ids, d) => (
                <li key={d} className="bg-surface p-3">
                  <h3 className="mb-2 text-sm font-medium tracking-normal text-muted">{tr(dayNames[d])}</h3>
                  <div className="space-y-2">
                    {ids.map((id) => (
                      <Lesson key={id} id={id} done={learned.includes(id)} />
                    ))}
                  </div>
                </li>
              ))}
              <li className="flex flex-col bg-surface p-3">
                <h3 className="mb-2 text-sm font-medium tracking-normal text-muted">{tr(dayNames[5])}</h3>
                <Link
                  to={week.mock === 'full' ? '/interview' : `/interview?branches=${week.mock.join(',')}`}
                  className="flex min-h-20 flex-1 items-center justify-center rounded-md border-2 border-red bg-surface px-3 py-2 text-center font-semibold text-red hover:bg-red hover:text-surface"
                >
                  {tr(week.mock === 'full' ? t('Phỏng vấn thử đầy đủ', 'Full mock interview') : ui.interview)}
                </Link>
              </li>
            </ol>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Lesson({ id, done }: { id: string; done: boolean }) {
  const { tr } = useLang()
  const article = findArticle(id)!
  return (
    <div className="flex items-start gap-1">
      <div className="min-w-0 flex-1">
        <Link to={`/articles/${id}`} className={`flex gap-2 leading-snug font-semibold hover:text-accent ${done ? 'text-muted' : ''}`}>
          <span className={`mt-1.5 size-2.5 shrink-0 rounded-sm ${coverColor[article.branch]}`} aria-hidden />
          <span className="min-w-0 break-words">{tr(article.title)}</span>
        </Link>
      </div>
      <button
        onClick={() => toggleLearned(id)}
        aria-pressed={done}
        aria-label={`${tr(done ? ui.learned : ui.markLearned)}: ${tr(article.title)}`}
        className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center"
      >
        <span className="grid size-5 place-items-center rounded-sm border border-muted">
          {done && <Check size={24} strokeWidth={3.5} className="-mt-2 ml-1 shrink-0 text-red" />}
        </span>
      </button>
    </div>
  )
}
