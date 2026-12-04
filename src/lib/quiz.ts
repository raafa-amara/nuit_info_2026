import type { Exhibit } from '@/src/types/museum'

export const QUIZ_LENGTH = 5
const CHOICE_COUNT = 3

export interface QuizQuestion {
  exhibit: Exhibit
  choices: number[]
  correctIndex: number
}

export function buildQuiz(exhibits: Exhibit[], questionCount: number): QuizQuestion[] {
  const allYears = [...new Set(exhibits.map(exhibit => exhibit.year))]

  return exhibits.slice(0, questionCount).map((exhibit, index) => {
    const distractors = allYears
      .filter(year => year !== exhibit.year)
      .sort((a, b) => Math.abs(a - exhibit.year) - Math.abs(b - exhibit.year))
      .slice(0, CHOICE_COUNT - 1)

    const correctIndex = index % CHOICE_COUNT
    const choices = [...distractors]
    choices.splice(correctIndex, 0, exhibit.year)

    return { exhibit, choices, correctIndex }
  })
}
