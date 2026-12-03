import { Check, Mic, Square, Timer } from 'lucide-react'
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FollowUp, PointList, Rich } from '../components/shared'
import {
  articles,
  articlesOf,
  branches,
  findArticle,
  getBranch,
  mustKnow,
  scenarios,
  selfIntro,
  t,
  type Article,
  type BranchId,
  type L,
  type Lang,
  type Question,
  type Scenario,
} from '../content'
import { ui, useLang, useTitle } from '../i18n'
import { speechSupported, useSpeech, type SpeechError } from '../speech'
import { addInterview, useHistory } from '../store'

const TARGET_SECONDS = 150
const SESSION_KEY = 'java-lineage:session'

interface Answer {
  text: string
  ticked: number[]
  seconds: number
}

interface Session {
  lang: Lang
  /** Article ids or scenario ids, in the order they are asked. */
  ids: string[]
  answers: Answer[]
  /** Index of the question on screen. Equal to ids.length once finished. */
  current: number
  phase: 'answering' | 'reviewing'
  askedAt: number
  /** Notes for the question on screen, not submitted yet. */
  draft?: string
}

/** Resolves an id to its question and where to study it. */
function resolve(id: string): { question: Question; branch?: BranchId; study: Article[] } | undefined {
  const article = findArticle(id)
  if (article) return { question: { id, ...article.question }, branch: article.branch, study: [article] }
  const scenario: Scenario | undefined = [selfIntro, ...scenarios].find((s) => s.id === id)
  if (scenario) return { question: scenario, study: scenario.related.map((r) => findArticle(r)!) }
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

type Mode = 'full' | 'quick' | 'custom'

function pickQuestions(mode: Mode, chosen: BranchId[]): string[] {
  if (mode === 'quick') return shuffle(mustKnow).slice(0, 5).map((a) => a.id)
  if (mode === 'custom') {
    const picked = shuffle(articles.filter((a) => chosen.includes(a.branch))).slice(0, 6)
    return picked.sort((a, b) => articles.indexOf(a) - articles.indexOf(b)).map((a) => a.id)
  }
  // Same arc as a real interview: warm-up, basics to framework, then a scenario.
  return [selfIntro.id, ...branches.map((b) => shuffle(articlesOf(b.id))[0].id), shuffle(scenarios)[0].id]
}

function loadSession(): Session | null {
  try {
    const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null') as Session | null
    return session?.ids.every((id) => resolve(id)) ? session : null
  } catch {
    return null
  }
}

export function InterviewPage() {
  useTitle(ui.interview)
  const [session, setSession] = useState(loadSession)

  // Survives a refresh or a detour to an article, but not closing the tab.
  useEffect(() => {
    try {
      if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
      else sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // Storage blocked: the interview still works until the page is left.
    }
  }, [session])

  const stepKey = session ? `${session.current}-${session.phase}` : 'setup'
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [stepKey])

  if (!session) return <Setup onStart={setSession} />
  if (session.current >= session.ids.length) return <Report session={session} onRestart={() => setSession(null)} />
  return <Room key={session.current} session={session} onChange={setSession} />
}

function Setup({ onStart }: { onStart: (session: Session) => void }) {
  const { tr, lang } = useLang()
  const history = useHistory()
  const [params] = useSearchParams()
  const preset = (params.get('branches') ?? '').split(',').filter((id): id is BranchId => branches.some((b) => b.id === id))
  const [mode, setMode] = useState<Mode>(preset.length ? 'custom' : 'full')
  const [chosen, setChosen] = useState<BranchId[]>(preset)
  const [spoken, setSpoken] = useState<Lang>(lang)

  const modes = [
    { id: 'full' as const, title: t('Buổi đầy đủ', 'Full interview'), note: t('8 câu: giới thiệu, mỗi nhánh một câu, kết bằng tình huống. Khoảng 30 phút.', '8 questions: introduction, one per branch, then a scenario. About 30 minutes.') },
    { id: 'quick' as const, title: t('Nhanh', 'Quick'), note: t('5 câu trọng tâm ngẫu nhiên. Khoảng 15 phút.', '5 random core questions. About 15 minutes.') },
    { id: 'custom' as const, title: t('Tự chọn nhánh', 'Choose branches'), note: t('Tối đa 6 câu từ những nhánh bạn muốn luyện.', 'Up to 6 questions from the branches you pick.') },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
      <h1>{tr(ui.interview)}</h1>
      <p className="mt-3 text-lg leading-relaxed text-muted">
        {tr(
          t(
            'Bạn trả lời từng câu như trong phòng phỏng vấn, rồi tự chấm theo danh sách ý cần có. Cuối buổi có điểm, lời phê và những bài nên đọc lại.',
            'Answer each question as you would in the room, then mark yourself against a list of what to cover. You finish with a score, comments and articles to revisit.',
          ),
        )}
      </p>

      <form
        className="mt-8 space-y-8"
        onSubmit={(event) => {
          event.preventDefault()
          const ids = pickQuestions(mode, chosen)
          onStart({ lang: spoken, ids, answers: [], current: 0, phase: 'answering', askedAt: Date.now() })
        }}
      >
        <fieldset>
          <legend className="mb-3 text-lg font-bold">{tr(t('Loại buổi phỏng vấn', 'Type of interview'))}</legend>
          <div className="space-y-2">
            {modes.map((m) => (
              <label key={m.id} className="flex cursor-pointer items-start gap-3 rounded-md border border-line bg-surface p-4 has-checked:border-accent has-checked:bg-soft">
                <input type="radio" name="mode" className="mt-1 size-4 accent-accent" checked={mode === m.id} onChange={() => setMode(m.id)} />
                <span>
                  <span className="block font-semibold">{tr(m.title)}</span>
                  <span className="text-muted">{tr(m.note)}</span>
                </span>
              </label>
            ))}
          </div>
          {mode === 'custom' && (
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={tr(t('Các nhánh', 'Branches'))}>
              {branches.map((b) => (
                <label key={b.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-line bg-surface px-3 has-checked:border-accent has-checked:bg-soft">
                  <input
                    type="checkbox"
                    className="size-4 accent-accent"
                    checked={chosen.includes(b.id)}
                    onChange={() => setChosen((ids) => (ids.includes(b.id) ? ids.filter((id) => id !== b.id) : [...ids, b.id]))}
                  />
                  {b.name}
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-lg font-bold">{tr(t('Người phỏng vấn nói tiếng', 'The interviewer speaks'))}</legend>
          <div className="flex flex-wrap gap-2">
            {(['vi', 'en'] as Lang[]).map((code) => (
              <label key={code} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-line bg-surface px-4 has-checked:border-accent has-checked:bg-soft">
                <input type="radio" name="spoken" className="size-4 accent-accent" checked={spoken === code} onChange={() => setSpoken(code)} />
                {code === 'vi' ? tr(t('Việt', 'Vietnamese')) : tr(t('Anh', 'English'))}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <button className="btn-primary" disabled={mode === 'custom' && !chosen.length}>
            {tr(t('Bắt đầu', 'Start'))}
          </button>
          {mode === 'custom' && !chosen.length && (
            <p className="mt-2 text-muted">{tr(t('Chọn ít nhất một nhánh để bắt đầu.', 'Pick at least one branch to start.'))}</p>
          )}
        </div>
      </form>

      {history.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl">{tr(t('Những buổi trước', 'Past interviews'))}</h2>
          <ul className="mt-3 border-t border-line">
            {history.slice(0, 8).map((record) => (
              <li key={record.at} className="flex items-baseline justify-between border-b border-line py-3">
                <span>
                  {new Date(record.at).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                  <span className="text-muted">
                    , {record.questions} {tr(t('câu', 'questions'))}
                  </span>
                </span>
                <span className="font-bold text-red tabular-nums">{formatScore(record.score, lang)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

interface RoomProps {
  session: Session
  onChange: Dispatch<SetStateAction<Session | null>>
}

function Room({ session, onChange }: RoomProps) {
  const { tr } = useLang()
  const { ids, current, phase, lang } = session
  const { question, branch } = resolve(ids[current])!
  const saved = session.answers[current]
  const isLast = current === ids.length - 1

  const advance = () => {
    const next = { ...session, current: current + 1, phase: 'answering' as const, askedAt: Date.now() }
    if (isLast) addInterview({ at: Date.now(), score: scoreOf(next), questions: ids.length })
    onChange(next)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold">
          {tr(t('Câu', 'Question'))} {current + 1}/{ids.length}
          <span className="font-normal text-muted">
            {' · '}
            {branch ? getBranch(branch).name : tr(question.id === selfIntro.id ? t('Làm quen', 'Warm-up') : t('Tình huống', 'Scenario'))}
          </span>
        </p>
        <button
          className="min-h-11 text-muted underline underline-offset-4 hover:text-ink"
          onClick={() => {
            if (window.confirm(tr(t('Dừng buổi phỏng vấn? Các câu đã trả lời sẽ không được lưu.', 'End this interview? Your answers will not be saved.')))) onChange(null)
          }}
        >
          {tr(t('Dừng buổi này', 'End interview'))}
        </button>
      </div>

      <div className="mt-2 flex gap-1" aria-hidden>
        {ids.map((id, i) => (
          <span key={id} className={`h-1.5 flex-1 rounded-full ${i <= current ? 'bg-accent' : 'bg-line'}`} />
        ))}
      </div>

      <h1 className="mt-10 leading-snug" lang={lang}>
        {question.q[lang]}
      </h1>

      {phase === 'answering' ? (
        <AnswerForm session={session} onChange={onChange} />
      ) : (
        <div className="mt-6 space-y-6">
          {saved.text && (
            <section>
              <h2 className="text-lg">{tr(t('Câu trả lời của bạn', 'Your answer'))}</h2>
              <p className="mt-2 rounded-md bg-soft px-4 py-3 whitespace-pre-wrap">{saved.text}</p>
            </section>
          )}
          <section>
            <h2 className="text-lg">{tr(t('Người phỏng vấn chờ nghe những ý này', 'What the interviewer listens for'))}</h2>
            <p className="mt-1 mb-2 text-muted">
              {tr(t('Chỉ đánh dấu ý bạn đã nói ra.', 'Tick only what you said.'))}
            </p>
            <PointList
              lang={lang}
              points={question.points}
              ticked={saved.ticked}
              onChange={(ticked) => onChange({ ...session, answers: session.answers.with(current, { ...saved, ticked }) })}
            />
          </section>
          <FollowUp followUp={question.followUp} lang={lang} />
          <button className="btn-primary" onClick={advance}>
            {tr(isLast ? t('Xem kết quả', 'See my result') : t('Câu tiếp theo', 'Next question'))}
          </button>
        </div>
      )}
    </div>
  )
}

const speechErrors: Record<SpeechError, L> = {
  permission: t(
    'Trình duyệt đang chặn micro. Bấm biểu tượng cạnh thanh địa chỉ, cho phép micro rồi thử lại.',
    'The browser is blocking the microphone. Click the icon next to the address bar, allow the microphone and try again.',
  ),
  microphone: t('Không tìm thấy micro. Kiểm tra micro đã cắm và được chọn trong hệ thống.', 'No microphone found. Check that one is connected and selected in your system settings.'),
  network: t('Không kết nối được dịch vụ nhận diện giọng nói. Kiểm tra mạng, hoặc thử Chrome hay Edge.', 'Could not reach the speech service. Check your connection, or try Chrome or Edge.'),
  language: t('Trình duyệt này chưa nhận diện được ngôn ngữ của buổi phỏng vấn. Hãy thử Chrome.', 'This browser cannot recognise the interview language. Try Chrome.'),
  other: t('Nhận diện giọng nói bị dừng. Bấm nút để thử lại, hoặc gõ câu trả lời.', 'Speech recognition stopped. Press the button to try again, or type your answer.'),
}

const join = (before: string, after: string) => (before && after && !/s$/.test(before) ? `${before} ${after}` : before + after)

/** Speak or type. Speech is added to the same box, so it can be corrected. */
function AnswerForm({ session, onChange }: RoomProps) {
  const { tr } = useLang()
  const text = session.draft ?? ''
  const speech = useSpeech(session.lang, (phrase) =>
    onChange((s) => s && { ...s, draft: join(s.draft ?? '', phrase) }),
  )
  const on = speech.status !== 'off'

  const submit = () =>
    onChange({
      ...session,
      phase: 'reviewing',
      draft: '',
      answers: [
        ...session.answers,
        // Include the phrase still being recognised when the button is pressed.
        { text: join(text, speech.interim).trim(), ticked: [], seconds: Math.round((Date.now() - session.askedAt) / 1000) },
      ],
    })

  return (
    <form
      className="mt-6"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <Clock since={session.askedAt} />

      {speechSupported ? (
        <div className="mt-5">
          <button type="button" onClick={on ? speech.stop : speech.start} className={on ? 'btn border border-red bg-surface text-red' : 'btn-quiet'}>
            {on ? <Square size={16} fill="currentColor" aria-hidden /> : <Mic size={18} aria-hidden />}
            {tr(on ? t('Dừng ghi', 'Stop recording') : t('Trả lời bằng giọng nói', 'Answer by voice'))}
          </button>
          <p className="mt-2 text-sm text-muted">
            {tr(
              t(
                'Trình duyệt có thể gửi âm thanh tới dịch vụ nhận diện của hãng (Chrome dùng Google). Web này không lưu bản ghi âm.',
                'Your browser may send audio to a speech service run by its maker (Chrome uses Google). This site keeps no recording.',
              ),
            )}
          </p>
        </div>
      ) : (
        <p className="mt-5 text-muted">
          {tr(t('Trình duyệt này không hỗ trợ nhận diện giọng nói. Hãy dùng Chrome, Edge hoặc Safari, hoặc gõ câu trả lời.', 'This browser does not support speech recognition. Use Chrome, Edge or Safari, or type your answer.'))}
        </p>
      )}
      {speech.error && (
        <p role="alert" className="mt-3 font-medium text-red">
          {tr(speechErrors[speech.error])}
        </p>
      )}

      <label htmlFor="answer" className="mt-5 mb-2 block font-semibold">
        {tr(t('Câu trả lời', 'Your answer'))}
      </label>
      <textarea
        id="answer"
        value={text}
        onChange={(event) => onChange({ ...session, draft: event.target.value })}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) submit()
        }}
        rows={8}
        placeholder={tr(t('Lời bạn nói hiện ở đây. Bạn cũng có thể gõ hoặc sửa lại.', 'What you say appears here. You can also type or correct it.'))}
        className="oly block w-full rounded-md border border-line bg-surface px-4 py-3 text-lg leading-[24px] placeholder:text-muted"
      />
      {on && (
        <p className="mt-2 min-h-12 text-muted">
          <span role="status" className="font-semibold text-red">
            {tr(speech.status === 'listening' ? t('Đang nghe', 'Listening') : t('Đang mở micro', 'Opening the microphone'))}
          </span>
          {speech.interim && <span lang={session.lang}>: {speech.interim}</span>}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button className="btn-primary">{tr(t('Tôi trả lời xong', 'I have finished'))}</button>
        <span className="hidden text-sm text-muted sm:inline">Ctrl + Enter</span>
      </div>
    </form>
  )
}

function Clock({ since }: { since: number }) {
  const { tr } = useLang()
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const seconds = Math.max(0, Math.floor((now - since) / 1000))
  const over = seconds > TARGET_SECONDS
  return (
    <p className={`flex items-center gap-2 ${over ? 'text-red' : 'text-muted'}`}>
      <Timer size={18} aria-hidden />
      <span className="font-semibold tabular-nums">{formatTime(seconds)}</span>
      {over
        ? tr(t('Nên kết lại câu trả lời', 'Time to wrap up'))
        : tr(t(`Nên gọn trong ${formatTime(TARGET_SECONDS)}`, `Aim for under ${formatTime(TARGET_SECONDS)}`))}
    </p>
  )
}

const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
const formatScore = (score: number, lang: Lang) => score.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', { maximumFractionDigits: 1 })

/** Every question weighs the same, however many points it has. */
function scoreOf(session: Session): number {
  const ratios = session.ids.map((id, i) => session.answers[i].ticked.length / resolve(id)!.question.points.length)
  return Math.round((ratios.reduce((sum, r) => sum + r, 0) / ratios.length) * 100) / 10
}

function Report({ session, onRestart }: { session: Session; onRestart: () => void }) {
  const { tr, lang } = useLang()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  const score = scoreOf(session)
  const rows = session.ids.map((id, i) => {
    const item = resolve(id)!
    const answer = session.answers[i]
    return { ...item, answer, missed: item.question.points.filter((_, p) => !answer.ticked.includes(p)) }
  })
  const weakest = rows
    .filter((row) => row.branch && row.missed.length)
    .sort((a, b) => b.missed.length / b.question.points.length - a.missed.length / a.question.points.length)[0]
  const slow = rows.filter((row) => row.answer.seconds > TARGET_SECONDS).length

  const verdict =
    score >= 8
      ? t('Trả lời chắc, đủ ý.', 'Solid and complete answers.')
      : score >= 5
        ? t('Nắm được ý chính, cần đào sâu thêm.', 'You have the main ideas. Go deeper.')
        : t('Còn hổng nhiều, ôn lại từ gốc rồi thử lần nữa.', 'Several gaps. Go back to the roots and try again.')

  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
      <h1 ref={heading} tabIndex={-1} className="outline-none">
        {tr(t('Kết quả buổi phỏng vấn', 'Your interview result'))}
      </h1>

      <div className="oly mt-6 grid border-2 border-ink bg-surface sm:grid-cols-[11rem_1fr]">
        <div className="border-b-2 border-ink p-4 sm:border-r-2 sm:border-b-0">
          <h2 className="text-base">{tr(t('Điểm', 'Score'))}</h2>
          <p className="-rotate-6 py-6 text-center font-hand text-5xl leading-normal text-red">{formatScore(score, lang)}</p>
        </div>
        <div className="p-4">
          <h2 className="text-base">{tr(t('Lời phê', 'Comments'))}</h2>
          <div className="mt-3 space-y-1 font-hand text-lg leading-[2.1] text-red">
            <p>{tr(verdict)}</p>
            {weakest?.branch && (
              <p>
                {tr(t('Yếu nhất:', 'Weakest:'))} {getBranch(weakest.branch).name}.
              </p>
            )}
            {slow > 0 && <p>{tr(t(`${slow} câu nói quá dài.`, `${slow} answer${slow > 1 ? 's' : ''} ran too long.`))}</p>}
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">
        {tr(t('Điểm trên thang 10, tính từ những ý bạn tự đánh dấu.', 'Out of 10, based on the points you ticked yourself.'))}
      </p>

      <h2 className="mt-12">{tr(t('Những ý còn thiếu', 'What you missed'))}</h2>
      <ol className="mt-4 border-t border-line">
        {rows.map((row, i) => (
          <li key={row.question.id} className="border-b border-line py-5">
            <div className="flex items-start justify-between gap-4">
              <h3 className="leading-snug font-semibold">
                {i + 1}. {tr(row.question.q)}
              </h3>
              <span className="shrink-0 font-semibold text-red tabular-nums">
                {row.answer.ticked.length}/{row.question.points.length}
              </span>
            </div>
            {row.missed.length ? (
              <>
                <ul className="mt-2 list-disc space-y-1 pl-9 marker:text-muted">
                  {row.missed.map((point) => (
                    <li key={point.en}>
                      <Rich text={tr(point)} />
                    </li>
                  ))}
                </ul>
                {row.study.length > 0 && (
                  <p className="mt-3 pl-5 text-muted">
                    {tr(t('Đọc lại:', 'Revisit:'))}{' '}
                    {row.study.map((a, n) => (
                      <span key={a.id}>
                        {n > 0 && ', '}
                        <Link to={`/articles/${a.id}`} className="link">
                          {tr(a.title)}
                        </Link>
                      </span>
                    ))}
                  </p>
                )}
              </>
            ) : (
              <p className="mt-2 flex items-center gap-2 pl-5 text-muted">
                <Check size={18} strokeWidth={3} className="text-red" aria-hidden />
                {tr(t('Đủ ý', 'Nothing missed'))}
              </p>
            )}
          </li>
        ))}
      </ol>
      <button className="btn-primary mt-8" onClick={onRestart}>
        {tr(t('Phỏng vấn lần nữa', 'Interview again'))}
      </button>
    </div>
  )
}
