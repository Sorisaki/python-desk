export const contentKey = item => item.id + '@' + item.version

export function lessonLink(chapter, block) {
  return '#learn/' + contentKey(chapter) + (block ? '/' + block.id : '')
}
export const quizLink = (quiz, attempt) => '#quiz/' + contentKey(quiz) + (attempt ? '/' + attempt : '')

export function makeCourse(chapters, units) {
  const quizzes = [...chapters.map(item => item.quiz), ...units.map(item => item.quiz)].filter(Boolean)
  function objectiveFor(id) {
    for (const chapter of chapters) {
      const block = chapter.blocks.find(block => block.id === id)
      if (block) return { chapter, block }
    }
  }
  return {
    chapters, units, quizzes, objectiveFor,
    findChapter: key => chapters.find(item => item.id === key || contentKey(item) === key),
    findQuiz: key => quizzes.find(item => item.id === key || contentKey(item) === key),
    unitFor: chapter => units.find(unit => unit.members.includes(chapter.id))
  }
}

