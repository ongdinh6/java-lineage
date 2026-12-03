export type Lang = 'vi' | 'en'
/** A string in both languages. Text between `backticks` renders as inline code. */
export type L = Record<Lang, string>
export const t = (vi: string, en: string): L => ({ vi, en })

export type BranchId = 'core' | 'oop' | 'solid' | 'patterns' | 'spring' | 'boot'
export type Weight = 'must' | 'often'

export interface Branch {
  id: BranchId
  name: string
  blurb: L
  /** Which branch it descends from; null means it comes straight from Java. */
  parent: BranchId | null
}

export interface Question {
  id: string
  q: L
  /** The ideas an interviewer listens for. Each one is worth a tick. */
  points: L[]
  followUp: { q: L; a: L }
}

export interface Article {
  id: string
  branch: BranchId
  weight: Weight
  title: L
  summary: L
  sections: { h: L; p: L }[]
  code: string
  trap: L
  question: Omit<Question, 'id'>
}

/** Interview questions that span several articles. */
export interface Scenario extends Question {
  related: string[]
}
