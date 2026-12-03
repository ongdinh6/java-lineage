import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getBranch, mustKnow, t, type Lang } from '../content'
import { ui, useLang, useTitle } from '../i18n'

const levels = [
  {
    topic: t('Phạm vi công việc', 'Scope of work'),
    junior: t('Hoàn thành task đã được chia nhỏ', 'Finishes tasks someone else has broken down'),
    middle: t('Tự nhận một tính năng, tự chia nhỏ và giao đúng hạn', 'Owns a feature, breaks it down and delivers it'),
    senior: t('Chịu trách nhiệm một hệ thống và hướng đi kỹ thuật', 'Owns a system and its technical direction'),
  },
  {
    topic: t('Cách trả lời kỹ thuật', 'Technical answers'),
    junior: t('Nói được khái niệm là gì', 'Says what a concept is'),
    middle: t('Giải thích cơ chế bên trong và khi nào không nên dùng', 'Explains the mechanism and when not to use it'),
    senior: t('So sánh đánh đổi ở quy mô hệ thống', 'Compares trade-offs at system scale'),
  },
  {
    topic: t('Khi có sự cố', 'When things break'),
    junior: t('Báo lại và làm theo hướng dẫn', 'Reports it and follows guidance'),
    middle: t('Tự khoanh vùng bằng log, metric và query', 'Narrows it down with logs, metrics and queries'),
    senior: t('Điều phối xử lý và ngăn lặp lại', 'Coordinates the response and prevents a repeat'),
  },
  {
    topic: t('Với đồng đội', 'With the team'),
    junior: t('Nhận review', 'Receives reviews'),
    middle: t('Review cho người khác, hỗ trợ Junior', 'Reviews others and supports Juniors'),
    senior: t('Đặt tiêu chuẩn cho cả nhóm', 'Sets the standard for the team'),
  },
]

const agenda = [
  { minutes: 5, title: t('Giới thiệu', 'Introductions'), note: t('Ấn tượng đầu tiên. Chuẩn bị sẵn 90 giây.', 'First impressions. Have 90 seconds ready.') },
  { minutes: 15, title: t('Java Core và OOP', 'Java Core and OOP'), note: t('Bắt đầu dễ rồi đào sâu cho tới khi bạn không biết.', 'Starts easy, then digs until you run out.') },
  { minutes: 15, title: t('Spring và database', 'Spring and databases'), note: t('Transaction, N+1, vòng đời bean. Hay hỏi kèm dự án của bạn.', 'Transactions, N+1, bean lifecycle. Often tied to your project.') },
  { minutes: 15, title: t('Tình huống hoặc viết code', 'Scenario or coding'), note: t('Nói suy nghĩ thành tiếng. Hỏi lại yêu cầu trước khi làm.', 'Think out loud. Clarify requirements first.') },
  { minutes: 10, title: t('Bạn hỏi lại', 'Your questions'), note: t('Chuẩn bị ít nhất hai câu.', 'Bring at least two.') },
]

const script = [
  {
    part: t('Bạn là ai', 'Who you are'),
    text: t(
      'Em là [tên], lập trình viên Java với [số] năm kinh nghiệm, chủ yếu làm backend bằng Spring Boot và [database].',
      'I\'m [name], a Java developer with [number] years of experience, mostly building backends with Spring Boot and [database].',
    ),
  },
  {
    part: t('Dự án gần nhất', 'Latest project'),
    text: t(
      'Gần đây em làm hệ thống [tên nghiệp vụ], phục vụ khoảng [quy mô]. Em phụ trách phần [module], từ thiết kế API tới lúc chạy trên production.',
      'Recently I worked on a [domain] system serving around [scale]. I was responsible for the [module], from API design through to production.',
    ),
  },
  {
    part: t('Một việc bạn tự hào', 'Something you are proud of'),
    text: t(
      'Việc em nhớ nhất là [vấn đề]. Em tìm ra nguyên nhân là [nguyên nhân], xử lý bằng [cách làm], và kết quả là [con số trước và sau].',
      'The work I remember most is [problem]. I traced it to [cause], solved it with [approach], and the result was [before and after numbers].',
    ),
  },
  {
    part: t('Vì sao ở đây', 'Why here'),
    text: t(
      'Em quan tâm vị trí này vì [lý do cụ thể về sản phẩm hoặc bài toán], và em muốn đi sâu hơn vào [hướng phát triển].',
      'I\'m interested in this role because [specific reason about the product or problem], and I want to go deeper into [direction].',
    ),
  },
]

const questionsToAsk = [
  t('Ba tháng đầu, anh chị kỳ vọng người ở vị trí này làm được gì?', 'What would you expect from this person in the first three months?'),
  t('Một thay đổi đi từ lúc code xong tới production như thế nào?', 'How does a change get from finished code to production?'),
  t('Phần nào của hệ thống đang khiến nhóm đau đầu nhất?', 'Which part of the system gives the team the most trouble?'),
  t('Nhóm quyết định kỹ thuật ra sao khi có ý kiến khác nhau?', 'How does the team decide when people disagree on a technical choice?'),
]

export function MiddlePage() {
  const { tr, lang } = useLang()
  useTitle(t('Phỏng vấn Middle Java Developer', 'Middle Java Developer interviews'))
  const [scriptLang, setScriptLang] = useState<Lang>(lang)

  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
      <h1>{tr(t('Chuẩn bị phỏng vấn Middle Java Developer', 'Preparing for a Middle Java Developer interview'))}</h1>
      <p className="mt-4 max-w-[65ch] text-lg leading-relaxed text-muted">
        {tr(
          t(
            'Ở mức Middle, câu hỏi chuyển từ "nó là gì" sang "nó chạy thế nào, và bạn đã gặp gì khi dùng nó". Trang này giúp bạn biết trước điều sẽ xảy ra trong phòng phỏng vấn.',
            'At Middle level, questions move from "what is it" to "how does it work, and what happened when you used it". This page shows you what to expect in the room.',
          ),
        )}
      </p>

      <section className="mt-14">
        <h2>{tr(t('Middle khác Junior và Senior ở đâu', 'How Middle differs from Junior and Senior'))}</h2>
        <p className="mt-2 max-w-[65ch] text-muted">
          {tr(t('Mỗi công ty chia cấp bậc một khác, đây là mặt bằng thường gặp.', 'Every company draws the lines differently. This is the common picture.'))}
        </p>
        <div className="mt-5 grid gap-6 md:hidden">
          {levels.map((row) => (
            <div key={row.topic.en}>
              <h3>{tr(row.topic)}</h3>
              <dl className="mt-2 space-y-2">
                <div><dt className="text-sm text-muted">Junior</dt><dd>{tr(row.junior)}</dd></div>
                <div className="rounded-md bg-soft p-3"><dt className="text-sm font-semibold text-accent">Middle</dt><dd className="font-medium">{tr(row.middle)}</dd></div>
                <div><dt className="text-sm text-muted">Senior</dt><dd>{tr(row.senior)}</dd></div>
              </dl>
            </div>
          ))}
        </div>
        <table className="mt-5 hidden w-full table-fixed border-collapse text-left md:table">
          <thead>
            <tr className="border-b-2 border-ink">
              <td className="w-[19%]" />
              <th scope="col" className="p-3 font-semibold">Junior</th>
              <th scope="col" className="w-[31%] bg-soft p-3 font-bold text-accent">Middle</th>
              <th scope="col" className="p-3 font-semibold">Senior</th>
            </tr>
          </thead>
          <tbody>
            {levels.map((row) => (
              <tr key={row.topic.en} className="border-b border-line align-top">
                <th scope="row" className="py-4 pr-3 font-semibold">{tr(row.topic)}</th>
                <td className="p-3 py-4 text-muted">{tr(row.junior)}</td>
                <td className="bg-soft p-3 py-4 font-medium">{tr(row.middle)}</td>
                <td className="p-3 py-4 text-muted">{tr(row.senior)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-16">
        <h2>{tr(t('Một buổi phỏng vấn 60 phút', 'A 60-minute interview'))}</h2>
        <ol className="mt-5 flex flex-col gap-1 md:flex-row">
          {agenda.map((item) => (
            <li key={item.title.en} className="md:min-w-0" style={{ flex: `${item.minutes + 8} 1 0` }}>
              <div className="rounded-sm bg-accent px-3 py-2 font-semibold whitespace-nowrap text-on-accent tabular-nums">
                {item.minutes} {tr(t('phút', 'min'))}
              </div>
              <div className="px-1 pt-3 pb-4 md:pr-3">
                <h3 className="leading-snug">{tr(item.title)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{tr(item.note)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2>{tr(t('Giới thiệu bản thân trong 90 giây', 'Introduce yourself in 90 seconds'))}</h2>
          <div className="flex rounded-md border border-line" role="group" aria-label={tr(t('Ngôn ngữ của mẫu', 'Script language'))}>
            {(['vi', 'en'] as Lang[]).map((code) => (
              <button
                key={code}
                onClick={() => setScriptLang(code)}
                aria-pressed={scriptLang === code}
                className={`min-h-11 rounded-[5px] px-4 font-medium ${scriptLang === code ? 'bg-accent text-on-accent' : 'text-muted hover:text-ink'}`}
              >
                {code === 'vi' ? 'Tiếng Việt' : 'English'}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 max-w-[65ch] text-muted">
          {tr(t('Thay phần trong ngoặc vuông bằng chuyện của bạn, rồi đọc thành tiếng vài lần.', 'Replace the brackets with your own story, then say it out loud a few times.'))}
        </p>
        <div className="oly mt-5 rounded-lg border border-line bg-surface p-5 sm:p-8">
          <dl className="space-y-6 border-l-2 border-red/60 pl-5 sm:pl-8">
            {script.map((step) => (
              <div key={step.part.en}>
                <dt className="text-sm font-semibold text-muted">{tr(step.part)}</dt>
                <dd className="mt-1 max-w-[62ch] text-lg leading-relaxed" lang={scriptLang}>
                  {step.text[scriptLang].split(/(\[[^\]]+\])/).map((part, i) =>
                    i % 2 ? <span key={i} className="font-semibold text-red">{part}</span> : part,
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mt-16">
        <h2>{tr(t('Những bài nên thuộc trước tiên', 'Learn these first'))}</h2>
        <ul className="mt-4 grid gap-x-10 sm:grid-cols-2">
          {mustKnow.map((a) => (
            <li key={a.id} className="border-b border-line">
              <Link to={`/articles/${a.id}`} className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 py-2 hover:text-accent">
                <span className="font-semibold">{tr(a.title)}</span>
                <span className="text-sm text-muted">{getBranch(a.branch).name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 grid gap-10 md:grid-cols-2">
        <div>
          <h2>{tr(t('Câu nên hỏi lại', 'Questions to ask them'))}</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed marker:text-muted">
            {questionsToAsk.map((q) => (
              <li key={q.en}>{tr(q)}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2>{tr(t('Khi bạn không biết câu trả lời', 'When you do not know the answer'))}</h2>
          <p className="mt-4 leading-relaxed">
            {tr(
              t(
                'Nói thẳng là bạn chưa dùng tới, rồi suy luận từ điều bạn biết: "Em chưa dùng ZGC trên production. Em hiểu là nó ưu tiên thời gian dừng ngắn, nên em sẽ cân nhắc khi dịch vụ nhạy với độ trễ." Đoán bừa dễ bị lộ ở câu hỏi tiếp theo.',
                'Say plainly that you have not used it, then reason from what you know: "I haven\'t run ZGC in production. I understand it favours short pauses, so I\'d consider it for latency-sensitive services." A bluff rarely survives the follow-up.',
              ),
            )}
          </p>
        </div>
      </section>

      <div className="mt-14">
        <Link to="/interview" className="btn-primary">
          {tr(ui.startInterview)}
        </Link>
      </div>
    </div>
  )
}
