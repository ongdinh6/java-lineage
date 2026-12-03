import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { L, Lang } from './content'
import { t } from './content/types'
import { readText, writeText } from './store'

interface LangContext {
  lang: Lang
  setLang: (lang: Lang) => void
  tr: (text: L) => string
}

const Context = createContext<LangContext | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (readText('lang') === 'en' ? 'en' : 'vi'))

  useEffect(() => {
    document.documentElement.lang = lang
    writeText('lang', lang)
  }, [lang])

  const value = useMemo(() => ({ lang, setLang, tr: (text: L) => text[lang] }), [lang])
  return <Context value={value}>{children}</Context>
}

export function useLang() {
  const context = useContext(Context)
  if (!context) throw new Error('useLang must be used inside LangProvider')
  return context
}

/** Sets the browser tab title for a page. */
export function useTitle(title: L) {
  const { tr } = useLang()
  const text = tr(title)
  useEffect(() => {
    document.title = `${text} | ${tr(ui.brand)}`
  }, [text, tr])
}

/** Strings used in more than one place. One-off page copy stays in its page. */
export const ui = {
  brand: t('Gia phả Java', 'Java Family Tree'),
  tree: t('Gia phả', 'Family tree'),
  roadmap: t('Lộ trình ôn', 'Study plan'),
  articles: t('Bài viết', 'Articles'),
  middle: t('Cho Middle', 'For Middles'),
  interview: t('Phỏng vấn thử', 'Mock interview'),
  startInterview: t('Vào phỏng vấn thử', 'Start a mock interview'),
  learned: t('Đã thuộc', 'Learned'),
  markLearned: t('Đánh dấu đã thuộc', 'Mark as learned'),
  must: t('Trọng tâm', 'Core topic'),
  read: t('Đọc bài', 'Read article'),
  followUp: t('Câu hỏi tiếp theo', 'Follow-up question'),
  kin: t('Họ hàng', 'Relatives'),
}
