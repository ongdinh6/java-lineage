import { Link } from 'react-router-dom'
import { ArticleRow, BranchTag, Notebook, QuestionCard } from '../components/shared'
import { articles, branches, findArticle, getBranch, mustKnow, studyOrder, t } from '../content'
import { ui, useLang, useTitle } from '../i18n'
import { useLearned } from '../store'

export function HomePage() {
  const { tr } = useLang()
  const learned = useLearned()
  useTitle(t('Ôn phỏng vấn Middle Java', 'Middle Java interview prep'))

  // A different question each day, the same one all day.
  const today = mustKnow[Math.floor(Date.now() / 86_400_000) % mustKnow.length]
  const nextUp = studyOrder.filter((id) => !learned.includes(id)).slice(0, 5)

  return (
    <>
      <section className="oly border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-20">
          <div className="border-l-2 border-red/60 pl-5 sm:pl-8">
            <h1 className="sm:text-5xl sm:leading-[1.15]">
              {tr(t('Kiến thức Java có gốc có ngành', 'Java knowledge has roots and branches'))}
            </h1>
            <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-muted">
              {tr(
                t(
                  `${articles.length} bài viết song ngữ nối với nhau như một cuốn gia phả, kèm lộ trình ôn bốn tuần và phòng phỏng vấn thử cho Middle Java Developer.`,
                  `${articles.length} bilingual articles linked like a family tree, with a four-week study plan and a mock interview room for Middle Java Developers.`,
                ),
              )}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/interview" className="btn-primary">
                {tr(ui.startInterview)}
              </Link>
              <Link to="/tree" className="btn-quiet">
                {tr(t('Xem gia phả', 'See the family tree'))}
              </Link>
            </div>
          </div>
          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold">{tr(t('Câu hỏi hôm nay', 'Question of the day'))}</h2>
              <BranchTag branch={getBranch(today.branch)} />
            </div>
            <QuestionCard question={today.question} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <h2>{tr(t('Sáu cuốn vở cần thuộc', 'Six notebooks to learn'))}</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {branches.map((branch) => (
            <Notebook key={branch.id} branch={branch} />
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 pt-16 sm:px-6 lg:grid-cols-[3fr_2fr]">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2>{learned.length ? tr(t('Học tiếp', 'Continue')) : tr(t('Bắt đầu từ đây', 'Start here'))}</h2>
            <Link to="/roadmap" className="link">
              {tr(t('Xem cả lộ trình', 'See the full plan'))}
            </Link>
          </div>
          {nextUp.length ? (
            <div className="mt-3">
              {nextUp.map((id) => (
                <ArticleRow key={id} article={findArticle(id)!} />
              ))}
            </div>
          ) : (
            <p className="mt-4 text-lg">
              {tr(t('Bạn đã thuộc hết các bài. Giờ là lúc vào phỏng vấn thử.', 'You have learned every article. Time for a mock interview.'))}
            </p>
          )}
        </div>
        <div className="self-start rounded-lg bg-soft p-6">
          <h2 className="text-xl">{tr(t('Đang nhắm vị trí Middle?', 'Aiming for a Middle role?'))}</h2>
          <p className="mt-3 leading-relaxed text-muted">
            {tr(
              t(
                'Xem nhà tuyển dụng kỳ vọng gì khác so với Junior, một buổi phỏng vấn thường diễn ra thế nào, và mẫu giới thiệu bản thân trong 90 giây.',
                'See what is expected beyond Junior, how an interview usually runs, and a 90-second self-introduction you can adapt.',
              ),
            )}
          </p>
          <Link to="/middle" className="link mt-4 inline-block">
            {tr(t('Đọc phần dành cho Middle', 'Read the Middle guide'))}
          </Link>
        </div>
      </section>
    </>
  )
}
