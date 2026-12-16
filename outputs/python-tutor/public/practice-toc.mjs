// Unified, read-only Practice table of contents across Python, C++, C, Maths, and Physics.
// Never records practice events, grades, or drafts while browsing.
import { taskKey } from './bank.mjs'
import { lessonLink } from './course.mjs'
import { artSrc, courseArt } from './course-art.mjs'
import { isFresh, isUnfinishedDraft, itemExposure, keyOfEvent } from './model.mjs'
import { catalogue } from './physics-fieldwork.mjs'

const KIND_ORDER = ['worked', 'guided', 'lab', 'independent', 'transfer', 'diagnostic', 'application', 'extra', 'delayed', 'refresher']
const RUNG_ORDER = ['warmup', 'standard', 'two', 'context', 'challenge', 'setup', 'tool', 'verify']

const MP_PILLARS = [
  {
    id: 'mp-pillar-calculus',
    title: 'Calculus, rates & energy',
    subtitle: 'Derivatives, midpoint strips, approximations, and energy along a path.',
    groups: ['Rates, totals and approximations', 'Differential equations', 'Energy and work'],
    includeOpeningLabs: true
  },
  {
    id: 'mp-pillar-linear',
    title: 'Vectors, frames & eigenvectors',
    subtitle: 'Reference frames, projections, constraints, and normal modes.',
    groups: ['Vectors and reference frames', 'Constraints and eigenvectors']
  },
  {
    id: 'mp-pillar-fields',
    title: 'Fields, flux & dynamics',
    subtitle: 'Surface flux, circulation, curl, and linearised response.',
    groups: ['Integration and flux', 'Circulation and curl', 'Dynamics and response']
  },
  {
    id: 'mp-pillar-dynamics',
    title: 'Equations, systems & Fourier',
    subtitle: 'First- and second-order ODEs, phase planes, PDEs, and mixed models.',
    groups: [
      'First-order equations',
      'Second-order equations',
      'Systems and the phase plane',
      'Fourier modes and partial differential equations',
      'Mixed problems'
    ],
    includeEndChecks: true
  }
]

const PHYSICS_DOMAINS = [
  { id: 'physics-mechanics', title: 'Mechanics', subtitle: 'Motion, Newton’s laws, conservation, torque, and rigid rotation.' },
  { id: 'physics-waves', title: 'Wave mechanics', subtitle: 'Travelling waves, damped and driven oscillators, interference, and sound.' },
  { id: 'physics-em', title: 'Electricity and magnetism', subtitle: 'Electric fields, DC circuits, magnetic forces, and Faraday induction.' }
]

const STATE_LABELS = {
  passed: 'Passed',
  verified: 'Verified',
  explored: 'Explored',
  draft: 'In progress',
  due: 'Due now',
  tried: 'Try again',
  locked: 'Scheduled',
  open: 'Not tried'
}

function toDraftMap(drafts) {
  if (drafts instanceof Map) return drafts
  return new Map(Object.entries(drafts ?? {}))
}

function sortRank(task) {
  const kindRank = KIND_ORDER.indexOf(task.kind)
  const k = kindRank < 0 ? 99 : kindRank
  const rungRank = task.rung ? RUNG_ORDER.indexOf(task.rung) : -1
  const r = rungRank < 0 ? (task.optional ? 80 : 40) : rungRank
  return [k, r]
}

function compareTasks(a, b) {
  const [ak, ar] = sortRank(a)
  const [bk, br] = sortRank(b)
  if (a.kind === 'transfer' && b.kind === 'transfer') return ar - br || a.title.localeCompare(b.title)
  return ak - bk || ar - br
}

function isCapstoneMilestone(task) {
  return task.id.startsWith('math-crc') || task.id.startsWith('math-circuit') ||
    task.skill === 'python-event-registration' || task.skill === 'c-capstone-crc'
}

function buildEvaluator({ subject, events, draftMap, now, config, schedule, mathReadiness, capstoneFollowupState, labels, rungs, capstone }) {
  const seenExamples = new Set(events.filter(e => e.type === 'example').map(keyOfEvent))
  const reviewCache = new Map()
  const reviewFor = skill => {
    if (!schedule) return null
    if (!reviewCache.has(skill)) reviewCache.set(skill, schedule(events, skill, now, config))
    return reviewCache.get(skill)
  }

  return function describeTask(task, { groupTitle = '', groupHref = '', extraMeta = '' } = {}) {
    const key = taskKey(task)
    const exposure = itemExposure(events, task)
    const hasPass = exposure.grades.some(g => g.outcome === 'pass')
    const hasIndependent = exposure.grades.some(g => g.outcome === 'pass' && g.evidence === 'independent')
    const hasGrade = exposure.grades.length > 0
    const draft = draftMap.get(key) ?? null
    const draftActive = isUnfinishedDraft(events, task, draft)
    const fresh = isFresh(events, task)

    let state = 'open'
    let statusText = task.kind === 'worked' ? 'Example' : STATE_LABELS.open
    let clickable = true
    let bucket = 'core'

    if (capstone?.transfer && task.id === capstone.transfer.id && capstoneFollowupState && !capstoneFollowupState.ready) {
      state = 'gated'
      statusText = capstoneFollowupState.due
        ? 'Opens ' + new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(capstoneFollowupState.due))
        : 'Needs capstone build'
    } else if (task.kind === 'delayed' && fresh) {
      const review = reviewFor(task.skill)
      if (review?.ready && review.task && taskKey(review.task) === key) {
        state = 'due'
        statusText = STATE_LABELS.due
      } else {
        state = 'locked'
        statusText = review ? 'Scheduled later' : 'After independent pass'
        clickable = false
      }
      bucket = 'delayed'
    } else if (subject === 'math' && task.kind === 'application' && mathReadiness && !mathReadiness(task).ready) {
      state = 'gated'
      statusText = 'Readiness needed'
    } else if (hasPass) {
      state = 'passed'
      statusText = hasIndependent ? STATE_LABELS.verified : STATE_LABELS.passed
    } else if (draftActive) {
      state = 'draft'
      statusText = STATE_LABELS.draft
    } else if (hasGrade) {
      state = 'tried'
      statusText = STATE_LABELS.tried
    } else if (task.kind === 'worked' && seenExamples.has(key)) {
      state = 'passed'
      statusText = STATE_LABELS.explored
    }

    if (task.kind === 'extra') bucket = 'extra'
    else if (task.kind === 'delayed') bucket = 'delayed'
    else if (subject === 'physics' && task.optional && task.level !== 'core') bucket = 'optional'

    const baseLabel = labels[task.kind] ?? task.kind
    const metaParts = [
      baseLabel,
      task.mode ?? '',
      task.rung ? (rungs[task.rung] ?? task.rung) : '',
      task.gateway ? 'Gateway' : '',
      task.level === 'foundation' ? 'Foundation' : '',
      task.optional && task.level !== 'core' ? (subject === 'physics' ? 'Optional Python' : 'Optional') : '',
      extraMeta
    ].filter(Boolean)

    const filterTags = new Set(['all'])
    if (state === 'draft' || state === 'due' || state === 'tried') filterTags.add('active')
    if (state === 'passed') filterTags.add('passed')
    if (task.kind === 'guided' || task.kind === 'worked' || task.kind === 'lab') filterTags.add('guided')
    if (task.kind === 'extra') filterTags.add('extra')
    if (task.kind === 'delayed') filterTags.add('delayed')
    if (subject === 'physics') {
      if (task.optional && task.level !== 'core') filterTags.add('physics-optional')
      else filterTags.add('physics-written')
      if (task.rung === 'warmup' || task.rung === 'standard') filterTags.add('physics-warmup')
      if (task.rung === 'challenge' || task.gateway) filterTags.add('physics-challenge')
    }
    if (subject === 'math') {
      if (task.kind === 'lab' || task.kind === 'diagnostic') filterTags.add('math-labs')
      else if (task.kind === 'application' || isCapstoneMilestone(task)) filterTags.add('math-apps')
      else filterTags.add('math-exercises')
    }
    if (!task.optional && !['extra', 'delayed'].includes(task.kind)) filterTags.add('core')

    const href = '#practice/' + key
    const searchBlob = [task.title, groupTitle, baseLabel, task.mode, task.rung && (rungs[task.rung] ?? task.rung), extraMeta]
      .filter(Boolean).join(' ').toLowerCase()

    return {
      key,
      task,
      title: task.title,
      href,
      state,
      statusText,
      clickable,
      bucket,
      meta: metaParts.join(' · '),
      groupTitle,
      groupHref,
      filterTags: [...filterTags],
      searchBlob
    }
  }
}

function summarizeSection(groups) {
  const items = groups.flatMap(g => g.items)
  const coreItems = items.filter(item => item.bucket !== 'delayed' && item.bucket !== 'optional')
  const countItems = coreItems.length ? coreItems : items
  const passed = countItems.filter(item => item.state === 'passed').length
  const drafts = items.filter(item => item.state === 'draft').length
  const due = items.filter(item => item.state === 'due').length
  return {
    total: countItems.length,
    allTotal: items.length,
    passed,
    drafts,
    due,
    delayed: items.filter(item => item.bucket === 'delayed').length,
    optional: items.filter(item => item.bucket === 'optional').length
  }
}

function buildProgrammingSections({ subject, track, evaluate }) {
  const { course, bank, capstone, skills } = track
  const capstoneSkillIds = new Set([
    capstone?.skill?.id,
    ...skills.filter(s => s.optional && !course.findChapter(s.id)).map(s => s.id)
  ].filter(Boolean))
  const grouped = new Map()
  const addToChapter = (chapterId, item) => {
    if (!grouped.has(chapterId)) grouped.set(chapterId, [])
    grouped.get(chapterId).push(item)
  }

  for (const task of bank) {
    // Match skill first so cross-skill capstone tasks don't duplicate inside chapter groups.
    let chapter = course.findChapter(task.skill)
    if (!chapter && !capstoneSkillIds.has(task.skill) && task.objective) {
      chapter = course.objectiveFor(task.objective)?.chapter
    }
    if (chapter) {
      addToChapter(chapter.id, task)
    } else {
      addToChapter(task.skill, task)
    }
  }

  const sections = []
  if (subject === 'c') {
    const [unit] = course.units
    for (const chapterId of unit.members) {
      const chapter = course.findChapter(chapterId)
      if (!chapter) continue
      const tasks = (grouped.get(chapter.id) ?? []).slice().sort(compareTasks)
      const items = tasks.map(t => evaluate(t, { groupTitle: chapter.title }))
      const groups = [{
        id: chapter.id,
        title: chapter.title,
        lessonHref: lessonLink(chapter),
        artId: chapter.id,
        items
      }]
      const summary = summarizeSection(groups)
      sections.push({
        id: chapter.id,
        title: chapter.title,
        subtitle: summary.delayed ? `${summary.total} exercises · ${summary.delayed} scheduled` : `${summary.total} exercises`,
        artId: chapter.id,
        lessonHref: lessonLink(chapter),
        groups,
        ...summary
      })
    }
  } else {
    for (const unit of course.units) {
      const groups = unit.members.map(chapterId => {
        const chapter = course.findChapter(chapterId)
        if (!chapter) return null
        const tasks = (grouped.get(chapter.id) ?? []).slice().sort(compareTasks)
        const items = tasks.map(t => evaluate(t, { groupTitle: chapter.title }))
        return {
          id: chapter.id,
          title: chapter.title,
          lessonHref: lessonLink(chapter),
          artId: unit.id,
          items
        }
      }).filter(Boolean)
      const chTitles = groups.map(g => g.title)
      const subtitle = chTitles.length <= 2 ? chTitles.join(' · ') : chTitles.slice(0, 2).join(' · ') + ' +' + (chTitles.length - 2)
      sections.push({
        id: unit.id,
        title: unit.title,
        subtitle,
        artId: unit.id,
        lessonHref: '#learn/' + unit.id + '@' + unit.version,
        groups,
        ...summarizeSection(groups)
      })
    }
  }

  if (capstone) {
    const capTasks = (grouped.get(capstone.skill.id) ?? []).slice().sort(compareTasks)
    if (capTasks.length) {
      const items = capTasks.map(t => evaluate(t, { groupTitle: capstone.skill.title }))
      const capArt = subject === 'c' ? 'c-capstone-crc' : 'python-capstone'
      const lessonHref = subject === 'c' ? '#capstone/crc32' : ''
      const groups = [{
        id: capstone.skill.id,
        title: capstone.skill.title,
        lessonHref,
        artId: capArt,
        items
      }]
      sections.push({
        id: capstone.skill.id,
        title: 'Capstone · ' + capstone.skill.title,
        subtitle: capstone.description || 'Optional cumulative engineering project.',
        artId: capArt,
        lessonHref,
        groups,
        ...summarizeSection(groups)
      })
    }
  }

  for (const capId of capstoneSkillIds) {
    if (capId === capstone?.skill?.id) continue
    const capTasks = (grouped.get(capId) ?? []).slice().sort(compareTasks)
    if (!capTasks.length) continue
    const skill = skills.find(s => s.id === capId)
    const capTitle = skill?.title ?? capId
    const lessonHref = capId === 'c-capstone-crc' ? '#capstone/crc32' : ''
    const items = capTasks.map(t => evaluate(t, { groupTitle: capTitle }))
    const groups = [{ id: capId, title: capTitle, lessonHref, artId: capId, items }]
    sections.push({
      id: capId,
      title: capTitle,
      subtitle: skill?.summary || 'Optional cumulative capstone project.',
      artId: capId,
      lessonHref,
      groups,
      ...summarizeSection(groups)
    })
  }

  // Fallback for any non-capstone unmapped skill if added in the future
  const coveredIds = new Set(sections.flatMap(s => s.groups.map(g => g.id)))
  const leftover = skills.filter(s => !coveredIds.has(s.id) && (grouped.get(s.id)?.length ?? 0) > 0)
  for (const skill of leftover) {
    const tasks = grouped.get(skill.id).slice().sort(compareTasks)
    const items = tasks.map(t => evaluate(t, { groupTitle: skill.title }))
    const groups = [{ id: skill.id, title: skill.title, lessonHref: '', artId: 'fundamentals', items }]
    sections.push({
      id: skill.id,
      title: skill.title,
      subtitle: skill.summary || '',
      artId: 'fundamentals',
      lessonHref: '',
      groups,
      ...summarizeSection(groups)
    })
  }

  return sections
}

function buildMathSections({ track, mathStrand, mathBooks, evaluate }) {
  const strandTasks = track.bank.filter(t => t.skill === mathStrand.skill)
  const book = mathBooks[mathStrand.id]

  if (mathStrand.id === 'physics-maths' && book?.groups?.length) {
    const byChapterId = new Map()
    for (const ch of book.chapters) byChapterId.set(ch.id, ch)
    const tasksByGroup = new Map(book.groups.map(g => [g.title, []]))

    for (const task of strandTasks) {
      if (task.kind === 'lab' || task.kind === 'diagnostic' || task.kind === 'application') continue
      const match = book.groups.find(g =>
        g.chapters.some(cid => {
          const ch = byChapterId.get(cid)
          return cid === task.objective || ch?.practice === task.id || ch?.lesson === task.objective
        })
      )
      const targetGroup = match?.title ?? book.groups.at(-1).title
      tasksByGroup.get(targetGroup).push(task)
    }

    return MP_PILLARS.map(pillar => {
      const groups = []
      if (pillar.includeOpeningLabs) {
        const labs = strandTasks.filter(t => t.kind === 'lab')
        if (labs.length) {
          groups.push({
            id: 'mp-opening-labs',
            title: 'Guided introductory labs',
            lessonHref: '/math#learn/math-physics@1',
            artId: pillar.id,
            items: labs.map(t => evaluate(t, { groupTitle: 'Guided introductory labs' }))
          })
        }
      }
      for (const groupTitle of pillar.groups) {
        const list = (tasksByGroup.get(groupTitle) ?? []).slice().sort(compareTasks)
        if (!list.length) continue
        groups.push({
          id: groupTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          title: groupTitle,
          lessonHref: '',
          artId: groupTitle,
          items: list.map(t => evaluate(t, { groupTitle }))
        })
      }
      if (pillar.includeEndChecks) {
        const end = strandTasks.filter(t => t.kind === 'diagnostic' || t.kind === 'application').sort(compareTasks)
        if (end.length) {
          groups.push({
            id: 'mp-readiness-application',
            title: 'Readiness checks & fresh application',
            lessonHref: '/math#applications',
            artId: 'math-applications',
            items: end.map(t => evaluate(t, { groupTitle: 'Readiness checks & fresh application' }))
          })
        }
      }
      return {
        id: pillar.id,
        title: pillar.title,
        subtitle: pillar.subtitle,
        artId: pillar.id,
        lessonHref: '/math#learn/math-unit-physics-maths@1',
        groups,
        ...summarizeSection(groups)
      }
    }).filter(s => s.groups.length > 0)
  }

  const chapterById = new Map((book?.chapters ?? []).map(c => [c.id, c]))
  const chapterForTask = task => {
    const direct = book?.chapters?.find(c => c.practice === task.id || c.id === task.objective)
    return direct ?? chapterById.get(task.objective)
  }

  const labTasks = strandTasks.filter(t => t.kind === 'lab' || t.kind === 'diagnostic').sort(compareTasks)
  const exerciseTasks = strandTasks.filter(t => t.kind === 'independent' && !isCapstoneMilestone(t))
  const appTasks = strandTasks.filter(t => t.kind === 'application' || isCapstoneMilestone(t)).sort(compareTasks)

  const sections = []
  if (labTasks.length) {
    const groups = [{
      id: mathStrand.id + '-labs',
      title: 'Guided labs & Python readiness',
      lessonHref: '/math#learn/math-unit-' + mathStrand.id + '@1',
      artId: 'math-labs',
      items: labTasks.map(t => evaluate(t, { groupTitle: 'Guided labs & readiness' }))
    }]
    sections.push({
      id: mathStrand.id + '-labs',
      title: 'Guided labs & readiness',
      subtitle: 'Interactive coding labs and Python preparation checks.',
      artId: 'math-labs',
      lessonHref: '/math#learn/math-unit-' + mathStrand.id + '@1',
      groups,
      ...summarizeSection(groups)
    })
  }

  if (exerciseTasks.length) {
    const byChap = new Map()
    for (const task of exerciseTasks) {
      const ch = chapterForTask(task)
      const label = ch ? (ch.topic ?? ch.title) : (mathStrand.title + ' exercises')
      if (!byChap.has(label)) byChap.set(label, { ch, list: [] })
      byChap.get(label).list.push(task)
    }
    const groups = [...byChap.entries()].map(([label, { ch, list }], idx) => ({
      id: ch?.id ?? 'ex-' + idx,
      title: label,
      lessonHref: ch ? '/math#math-reading/' + mathStrand.id + '/' + ch.id : '',
      artId: mathStrand.id,
      items: list.map(t => evaluate(t, { groupTitle: label }))
    }))
    sections.push({
      id: mathStrand.id + '-exercises',
      title: 'Textbook exercises',
      subtitle: exerciseTasks.length + ' independent practice problems linked to chapters.',
      artId: mathStrand.id,
      lessonHref: '/math#math-book/' + mathStrand.id,
      groups,
      ...summarizeSection(groups)
    })
  }

  if (appTasks.length) {
    const groups = [{
      id: mathStrand.id + '-applications',
      title: 'Fresh application & capstones',
      lessonHref: '/math#applications',
      artId: 'math-applications',
      items: appTasks.map(t => evaluate(t, { groupTitle: 'Fresh application & capstones' }))
    }]
    sections.push({
      id: mathStrand.id + '-applications',
      title: 'Fresh application & capstones',
      subtitle: 'Unlocked once Maths and Python readiness checks pass.',
      artId: 'math-applications',
      lessonHref: '/math#applications',
      groups,
      ...summarizeSection(groups)
    })
  }

  return sections
}

function buildPhysicsSections({ track, physicsTopics, evaluate }) {
  return physicsTopics.map((topic, index) => {
    const domainMeta = PHYSICS_DOMAINS[index] ?? {
      id: 'physics-' + index,
      title: topic.title,
      subtitle: topic.units.map(u => u.title).join(' · ')
    }
    const groups = topic.units.map(unit => {
      const tasks = track.bank.filter(t => t.skill === unit.id).slice().sort(compareTasks)
      return {
        id: unit.id,
        title: unit.title,
        lessonHref: '#learn/' + unit.id + '@1/' + unit.parts[0].id,
        artId: unit.id + '-unit',
        items: tasks.map(t => evaluate(t, { groupTitle: unit.title }))
      }
    })
    return {
      id: domainMeta.id,
      title: topic.title,
      subtitle: topic.units.length + ' chapters · ' + domainMeta.subtitle,
      artId: domainMeta.id,
      lessonHref: '#learn/' + topic.units[0].id + '@1',
      groups,
      ...summarizeSection(groups)
    }
  })
}

export function buildPracticeModel({
  subject,
  track,
  events = [],
  drafts = new Map(),
  now = Date.now(),
  config,
  schedule,
  recommend,
  resumeTask,
  mathStrand,
  mathReadiness,
  capstoneFollowupState,
  mathBooks = {},
  physicsTopics = [],
  strands = [],
  labels = {},
  rungs = {},
  fieldStudyCount = catalogue.length
}) {
  const draftMap = toDraftMap(drafts)
  const courseTitle = subject === 'math' ? mathStrand.title : (track.language === 'Mathematics' ? 'Maths' : track.language)
  const readinessForTask = task => {
    if (subject !== 'math' || !mathReadiness) return { ready: true }
    const strand = strands.find(s => s.skill === task.skill) ?? mathStrand
    return mathReadiness(strand)
  }

  const evaluate = buildEvaluator({
    subject, events, draftMap, now, config, schedule,
    mathReadiness: readinessForTask, capstoneFollowupState,
    labels, rungs, capstone: track.capstone
  })

  let sections
  if (subject === 'math') {
    sections = buildMathSections({ track, mathStrand, mathBooks, evaluate })
  } else if (subject === 'physics') {
    sections = buildPhysicsSections({ track, physicsTopics, evaluate })
  } else {
    sections = buildProgrammingSections({ subject, track, evaluate })
  }

  const allItems = sections.flatMap(s => s.groups.flatMap(g => g.items))
  const sectionForKey = key => sections.find(s => s.groups.some(g => g.items.some(i => i.key === key)))

  // Build Hero recommendation
  let hero
  if (resumeTask) {
    const key = taskKey(resumeTask)
    const sec = sectionForKey(key) ?? sections[0]
    hero = {
      eyebrow: courseTitle + ' · Resume draft',
      title: resumeTask.title,
      description: 'You have an unfinished draft waiting here.',
      href: '#practice/' + key,
      cta: 'Resume activity',
      artId: sec?.artId ?? 'fundamentals',
      secondaryHref: subject === 'physics' ? '#practice/generator' : '',
      secondaryLabel: subject === 'physics' ? 'Problem generator' : '',
      sectionId: sec?.id
    }
  } else if (subject === 'physics') {
    const firstCore = allItems.find(i => i.bucket === 'core' && i.state === 'open') ?? allItems[0]
    const sec = firstCore ? sectionForKey(firstCore.key) : sections[0]
    hero = {
      eyebrow: 'Physics · Practice & problems',
      title: firstCore ? firstCore.title : 'Solve physics problems',
      description: 'Work through structured chapter sets by difficulty rung, or mix topics in the problem generator.',
      href: firstCore ? firstCore.href : '#practice/generator',
      cta: firstCore ? 'Start problem' : 'Open problem generator',
      artId: sec?.artId ?? 'physics-mechanics',
      secondaryHref: firstCore ? '' : '#practice/generator',
      secondaryLabel: firstCore ? '' : 'Open problem generator',
      sectionId: sec?.id
    }
  } else if (subject === 'math') {
    const readiness = mathReadiness?.(mathStrand) ?? { ready: false }
    const targetTask = readiness.ready ? mathStrand.application : mathStrand.openingLab
    const key = taskKey(targetTask)
    const sec = sectionForKey(key) ?? sections[0]
    hero = {
      eyebrow: mathStrand.title + (readiness.ready ? ' · Application unlocked' : ' · Guided lab'),
      title: targetTask.title,
      description: readiness.ready
        ? 'Your maths and Python checks are verified. Try the fresh application.'
        : 'Start with a guided lab or explore chapter exercises below.',
      href: '#practice/' + key,
      cta: readiness.ready ? 'Open application' : 'Start guided lab',
      artId: mathStrand.id,
      secondaryHref: '#applications',
      secondaryLabel: readiness.ready ? 'All math applications' : 'See what unlocks application',
      sectionId: sec?.id
    }
  } else {
    const rec = recommend?.()
    const target = rec?.task ?? allItems[0]?.task
    const key = target ? taskKey(target) : ''
    const sec = (key && sectionForKey(key)) || sections[0]
    hero = {
      eyebrow: courseTitle + ' · ' + (rec?.due ? 'Review due' : 'Recommended next'),
      title: target ? target.title : 'Practice exercises',
      description: rec?.reason ?? 'Follow the guided and independent checks matched to your lessons.',
      href: key ? '#practice/' + key : '#learn',
      cta: rec?.due ? 'Start due review' : 'Start activity',
      artId: sec?.artId ?? 'fundamentals',
      sectionId: sec?.id
    }
  }

  if (hero.artId && sections[0]?.artId && artSrc(hero.artId) === artSrc(sections[0].artId) && artSrc(sections[0].artId) !== '/study-desk.webp') {
    hero.artId = 'study-desk'
  }

  const totalPassed = sections.reduce((sum, s) => sum + s.passed, 0)
  const totalCore = sections.reduce((sum, s) => sum + s.total, 0)
  const totalDrafts = sections.reduce((sum, s) => sum + s.drafts, 0)
  const totalDue = sections.reduce((sum, s) => sum + s.due, 0)

  const filters = subject === 'physics'
    ? [
        ['all', 'All'],
        ['active', 'In progress'],
        ['physics-written', 'Written & Transfer'],
        ['physics-optional', 'Optional Python'],
        ['physics-warmup', 'Warm-up & Standard'],
        ['physics-challenge', 'Challenge & Gateway']
      ]
    : subject === 'math'
      ? [
          ['all', 'All'],
          ['active', 'In progress'],
          ['math-labs', 'Labs & checks'],
          ['math-exercises', 'Textbook exercises'],
          ['math-apps', 'Applications & capstones']
        ]
      : [
          ['all', 'All'],
          ['active', 'In progress'],
          ['core', 'Core checks'],
          ['guided', 'Worked & Guided'],
          ...(subject === 'python' ? [['extra', 'Extra drills']] : []),
          ['delayed', 'Delayed reviews']
        ]

  return {
    subject,
    courseTitle,
    mathStrand,
    strands,
    hero,
    sections,
    filters,
    fieldStudyCount,
    summary: {
      passed: totalPassed,
      total: totalCore,
      drafts: totalDrafts,
      due: totalDue
    }
  }
}

function sectionCountText(sec, subject) {
  if (!sec) return ''
  if (subject === 'physics') {
    return sec.optional ? `${sec.total} core · ${sec.optional} optional Python` : `${sec.total} exercises`
  }
  const parts = [`${sec.total} exercises`]
  if (sec.delayed) parts.push(`${sec.delayed} scheduled`)
  return parts.join(' · ')
}

function renderTaskRow(item, escape, { extraMetaInline = '', readingHref = '', readingTitle = '' } = {}) {
  const titleHtml = item.clickable
    ? `<a class="ptoc-title" href="${escape(item.href)}">${escape(item.title)}</a>`
    : `<span class="ptoc-title ptoc-title-locked">${escape(item.title)}</span>`
  const badge = item.state === 'open' ? '' : `<span class="ptoc-badge ptoc-badge-${item.state}">${escape(item.statusText)}</span>`
  const metaText = extraMetaInline ? `${extraMetaInline} · ${item.meta}` : item.meta
  const reading = readingHref
    ? ` <a class="ptoc-inline-reading" href="${escape(readingHref)}">Open reading${readingTitle ? `<span class="visually-hidden">: ${escape(readingTitle)}</span>` : ''}</a>`
    : ''
  return `<li class="ptoc-row" data-state="${item.state}" data-key="${escape(item.key)}" data-tags="${escape(item.filterTags.join(' '))}" data-search="${escape(item.searchBlob)}">
    <span class="ptoc-dot" aria-hidden="true"></span>
    <span class="ptoc-row-body">${titleHtml}<span class="ptoc-meta">${escape(metaText)}${reading}</span></span>
    ${badge}
  </li>`
}

function renderFlatMathSection(groups, escape) {
  const rows = groups.flatMap(g => g.items.map(item => renderTaskRow(item, escape, {
    extraMetaInline: g.title,
    readingHref: g.lessonHref,
    readingTitle: g.title
  }))).join('')
  return `<article class="ptoc-chapter ptoc-flat-wrap"><ul class="ptoc-list ptoc-flat-math" role="list">${rows}</ul></article>`
}

function renderGroup(group, { subject, escape, compactHead = false, hideHead = false }) {
  const coreRows = group.items.filter(i => i.bucket !== 'delayed' && i.bucket !== 'optional')
  const optionalRows = group.items.filter(i => i.bucket === 'optional')
  const delayedRows = group.items.filter(i => i.bucket === 'delayed')
  const activeDelayed = delayedRows.filter(i => i.state !== 'locked')
  const lockedDelayed = delayedRows.filter(i => i.state === 'locked')

  const mainRows = [...coreRows, ...activeDelayed]
  const done = mainRows.filter(i => i.state === 'passed').length
  const total = mainRows.length

  const head = hideHead ? '' : subject === 'physics'
    ? `<header class="ptoc-chapter-head">
        ${courseArt(group.artId)}
        <div>
          <h3 tabindex="-1">${escape(group.title)}</h3>
          <p class="small muted">${done} of ${total} core passed${group.lessonHref ? ` · <a href="${escape(group.lessonHref)}">Open lesson</a>` : ''}</p>
        </div>
      </header>`
    : `<div class="ptoc-subhead">
        <h3 tabindex="-1">${escape(group.title)}</h3>
        ${group.lessonHref ? `<a class="ptoc-lesson-link" href="${escape(group.lessonHref)}">Open ${subject === 'math' ? 'reading' : 'lesson'} →</a>` : ''}
      </div>`

  const listClass = subject === 'physics' && mainRows.length >= 6 ? 'ptoc-list ptoc-list-two' : 'ptoc-list'
  const listMarkup = mainRows.length
    ? `<ul class="${listClass}" role="list">${mainRows.map(i => renderTaskRow(i, escape)).join('')}</ul>`
    : ''

  const optionalMarkup = optionalRows.length
    ? `<details class="ptoc-subfold ptoc-optional">
        <summary>Optional Python labs (${optionalRows.length})</summary>
        <ul class="ptoc-list" role="list">${optionalRows.map(i => renderTaskRow(i, escape)).join('')}</ul>
      </details>`
    : ''

  const delayedMarkup = lockedDelayed.length
    ? `<details class="ptoc-subfold ptoc-delayed">
        <summary>Scheduled delayed reviews (${lockedDelayed.length})</summary>
        <ul class="ptoc-list" role="list">${lockedDelayed.map(i => renderTaskRow(i, escape)).join('')}</ul>
      </details>`
    : ''

  return `<article class="ptoc-chapter${subject === 'physics' ? ' card' : ''}${compactHead ? ' ptoc-chapter-compact' : ''}" id="ptoc-ch-${escape(group.id)}">
    ${head}${listMarkup}${optionalMarkup}${delayedMarkup}
  </article>`
}

export function renderPracticeTOC(model, { selectedId, escape = String } = {}) {
  const { subject, courseTitle, mathStrand, strands, hero, sections, filters, summary, fieldStudyCount } = model
  const activeSection = sections.find(s => s.id === selectedId) ?? sections.find(s => s.id === hero.sectionId) ?? sections[0]
  const activeId = activeSection?.id ?? ''

  const summaryParts = [
    courseTitle,
    `${summary.passed} of ${summary.total} passed`,
    summary.drafts ? `${summary.drafts} in progress` : '',
    summary.due ? `${summary.due} due` : ''
  ].filter(Boolean).join(' · ')

  const utilLinks = [
    subject === 'math' ? `<a href="#applications">Math applications</a>` : '',
    `<a href="#exam">Exam mode</a>`,
    `<a href="#progress">View results</a>`
  ].filter(Boolean).join('')

  const heroSection = `<section class="toc-hero" aria-labelledby="practice-hero-title">
    <img class="toc-hero-img" src="${escape(artSrc(hero.artId))}" alt="" width="640" height="360" loading="eager" decoding="async">
    <div class="toc-hero-copy">
      <p class="toc-hero-eyebrow">${escape(hero.eyebrow)}</p>
      <h2 id="practice-hero-title">${escape(hero.title)}</h2>
      <p>${escape(hero.description)}</p>
      <div class="toc-hero-actions">
        <a class="button primary" href="${escape(hero.href)}">${escape(hero.cta)} <span aria-hidden="true">→</span></a>
        ${hero.secondaryHref ? `<a class="toc-hero-secondary" href="${escape(hero.secondaryHref)}">${escape(hero.secondaryLabel)}</a>` : ''}
      </div>
    </div>
  </section>`

  const strandBar = subject === 'math' && strands.length
    ? `<nav class="toc-strand-bar" aria-label="Maths practice strands">${strands.map(s =>
        `<a href="#practice/section/strand:${escape(s.id)}"${s.id === mathStrand.id ? ' aria-current="true"' : ''}>${escape(s.title)}</a>`
      ).join('')}</nav>`
    : ''

  const generatorBanner = subject === 'physics'
    ? `<a class="toc-generator" href="#practice/generator">
        ${courseArt('physics-fieldwork', { eager: true })}
        <span class="toc-generator-copy">
          <small>Interactive library · ${fieldStudyCount} sets</small>
          <strong>Physics problem generator</strong>
          <span>Mix topics across ${fieldStudyCount} traditional and real-world multi-step problems with graduated hints.</span>
        </span>
        <span class="toc-generator-arrow" aria-hidden="true">→</span>
      </a>`
    : ''

  const deck = `<nav class="toc-deck" aria-label="Practice sections">
    ${sections.map((sec, idx) => {
      const current = sec.id === activeId
      const badge = sec.due ? `${sec.due} due` : sec.drafts ? `${sec.drafts} draft` : sec.total && sec.passed === sec.total ? 'Complete' : ''
      const max = Math.max(1, sec.total)
      return `<a class="toc-card" href="#practice/section/${escape(sec.id)}"${current ? ' aria-current="true"' : ''}>
        <span class="toc-card-art">
          ${courseArt(sec.artId)}
          <span class="toc-card-num" aria-hidden="true">${String(idx + 1).padStart(2, '0')}</span>
          ${badge ? `<span class="toc-card-pill" data-kind="${sec.due ? 'due' : sec.drafts ? 'draft' : 'complete'}">${escape(badge)}</span>` : ''}
        </span>
        <span class="toc-card-body">
          <strong>${escape(sec.title)}</strong>
          <span class="toc-card-sub">${escape(sec.subtitle)}</span>
          <span class="toc-card-foot">
            <progress class="toc-progress" value="${sec.passed}" max="${max}" aria-label="${escape(sec.title)}: ${sec.passed} of ${sec.total} passed"></progress>
            <small>${sec.passed}/${sec.total}</small>
            <span class="toc-card-arrow" aria-hidden="true">→</span>
          </span>
        </span>
      </a>`
    }).join('')}
  </nav>`

  const toolbar = `<div class="ptoc-toolbar">
    <div class="ptoc-search-wrap">
      <input type="search" id="practice-search" aria-label="Filter practice exercises" placeholder="Filter exercises by title, chapter, or type…">
    </div>
    <div class="ptoc-filters" role="group" aria-label="Filter by exercise type">
      ${filters.map(([id, label], idx) =>
        `<button type="button" class="ptoc-chip" data-ptoc-filter="${escape(id)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${escape(label)}</button>`
      ).join('')}
    </div>
    <span class="ptoc-count muted">${escape(sectionCountText(activeSection, subject))}</span>
    <span class="ptoc-status visually-hidden" role="status" aria-live="polite"></span>
  </div>`

  const isFlatMath = sec => subject === 'math' && !sec.id.startsWith('mp-pillar-') &&
    sec.groups.length > 3 &&
    sec.groups.every(g => g.items.length <= 2) &&
    sec.groups.filter(g => g.items.length === 1).length >= sec.groups.length - 1

  const chapterJumps = activeSection && activeSection.groups.length > 1 && !isFlatMath(activeSection)
    ? `<nav class="ptoc-jumps" aria-label="Chapters in ${escape(activeSection.title)}">${activeSection.groups.map(g =>
        `<button type="button" class="ptoc-chip" data-ptoc-jump="ptoc-ch-${escape(g.id)}">${escape(g.title)}</button>`
      ).join('')}</nav>`
    : ''

  const allSectionViews = sections.map(sec => {
    const isSelected = sec.id === activeId
    const body = isFlatMath(sec)
      ? renderFlatMathSection(sec.groups, escape)
      : sec.groups.map(g => renderGroup(g, {
          subject,
          escape,
          hideHead: sec.groups.length === 1 && subject !== 'physics' && (g.title === sec.title || g.lessonHref === sec.lessonHref)
        })).join('')
    return `<div class="ptoc-section-view" data-ptoc-section="${escape(sec.id)}"${isSelected ? '' : ' hidden'}>
      <p class="ptoc-cross-section-title" hidden>${escape(sec.title)}</p>
      ${body}
    </div>`
  }).join('')

  const panel = `<section class="ptoc-panel" id="practice-panel" aria-labelledby="practice-section-title">
    <header class="ptoc-panel-head">
      <div>
        <span class="kicker" id="practice-section-kicker">${escape(courseTitle)} · Section ${String(Math.max(0, sections.indexOf(activeSection)) + 1).padStart(2, '0')} of ${String(sections.length).padStart(2, '0')}</span>
        <h2 id="practice-section-title" tabindex="-1">${escape(activeSection?.title ?? 'Practice exercises')}</h2>
      </div>
      ${activeSection?.lessonHref ? `<a class="button" href="${escape(activeSection.lessonHref)}">Open section lessons</a>` : ''}
    </header>
    ${chapterJumps}
    <div id="ptoc-sections">${allSectionViews}</div>
    <div id="ptoc-empty" class="ptoc-empty card" hidden>
      <p>No exercises match the current search or filter.</p>
      <button type="button" class="button" data-ptoc-clear>Clear filters</button>
    </div>
  </section>`

  return `<div class="toc-shell ptoc-shell" data-subject="${escape(subject)}">
    <header class="page-head toc-page-head">
      <div>
        <h1 tabindex="-1">Practice</h1>
        <p>${escape(summaryParts)}</p>
      </div>
      <nav aria-label="Practice tools">${utilLinks}</nav>
    </header>
    ${heroSection}
    ${strandBar}
    ${generatorBanner}
    ${deck}
    ${toolbar}
    ${panel}
  </div>`
}

export function bindPracticeTOC(main, model, { selectedId } = {}) {
  const shell = main.querySelector('.ptoc-shell')
  if (!shell) return
  const searchInput = shell.querySelector('#practice-search')
  const filterButtons = [...shell.querySelectorAll('[data-ptoc-filter]')]
  const countEl = shell.querySelector('.ptoc-count')
  const statusEl = shell.querySelector('.ptoc-status')
  const kickerEl = shell.querySelector('#practice-section-kicker')
  const titleEl = shell.querySelector('#practice-section-title')
  const jumpsEl = shell.querySelector('.ptoc-jumps')
  const emptyEl = shell.querySelector('#ptoc-empty')
  const clearBtn = shell.querySelector('[data-ptoc-clear]')
  const sectionViews = [...shell.querySelectorAll('[data-ptoc-section]')]

  const activeSection = model.sections.find(s => s.id === selectedId) ??
    model.sections.find(s => s.id === model.hero.sectionId) ??
    model.sections[0]
  const activeId = activeSection?.id ?? ''
  const defaultTitle = activeSection?.title ?? 'Practice exercises'
  const defaultKicker = kickerEl?.textContent ?? ''
  const defaultCount = sectionCountText(activeSection, model.subject)

  let currentFilter = 'all'
  let announceTimer = null
  const normalise = text => String(text ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

  function applyFilter(announce = false) {
    const query = normalise(searchInput?.value ?? '')
    const words = query ? query.split(' ') : []
    const filtering = Boolean(words.length || currentFilter !== 'all')
    let matchedRows = 0

    for (const view of sectionViews) {
      const isSelected = view.dataset.ptocSection === activeId
      const crossHeading = view.querySelector('.ptoc-cross-section-title')
      if (!filtering) {
        view.hidden = !isSelected
        if (crossHeading) crossHeading.hidden = true
        for (const row of view.querySelectorAll('.ptoc-row')) row.hidden = false
        for (const chapter of view.querySelectorAll('.ptoc-chapter')) chapter.hidden = false
        for (const sub of view.querySelectorAll('.ptoc-subfold')) {
          sub.hidden = false
          sub.open = false
        }
        continue
      }

      let sectionMatches = 0
      for (const chapter of view.querySelectorAll('.ptoc-chapter')) {
        let chapterMatches = 0
        for (const row of chapter.querySelectorAll('.ptoc-row')) {
          const tags = (row.dataset.tags ?? '').split(' ')
          const hay = row.dataset.search ?? ''
          const matchesTag = currentFilter === 'all' || tags.includes(currentFilter)
          const matchesWords = !words.length || words.every(w => hay.includes(w))
          const show = matchesTag && matchesWords
          row.hidden = !show
          if (show) {
            chapterMatches++
            sectionMatches++
            matchedRows++
          }
        }
        for (const sub of chapter.querySelectorAll('.ptoc-subfold')) {
          const subVisible = [...sub.querySelectorAll('.ptoc-row')].some(r => !r.hidden)
          sub.hidden = !subVisible
          if (subVisible) sub.open = true
        }
        chapter.hidden = chapterMatches === 0
      }
      view.hidden = sectionMatches === 0
      if (crossHeading) crossHeading.hidden = sectionMatches === 0
    }

    shell.dataset.filtering = filtering ? 'true' : 'false'
    if (jumpsEl) jumpsEl.hidden = filtering
    if (emptyEl) emptyEl.hidden = !filtering || matchedRows > 0
    if (titleEl) titleEl.textContent = filtering ? 'Filtered exercises' : defaultTitle
    if (kickerEl) kickerEl.textContent = filtering ? `${model.courseTitle} · Across all sections` : defaultKicker
    const msg = filtering
      ? (matchedRows === 1 ? '1 matching exercise' : `${matchedRows} matching exercises`)
      : defaultCount
    if (countEl) countEl.textContent = msg
    if (announce && statusEl) {
      clearTimeout(announceTimer)
      announceTimer = setTimeout(() => { statusEl.textContent = msg }, 180)
    }
  }

  searchInput?.addEventListener('input', () => applyFilter(true))

  for (const btn of filterButtons) {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.ptocFilter
      for (const other of filterButtons) other.setAttribute('aria-pressed', String(other === btn))
      applyFilter(true)
    })
  }

  clearBtn?.addEventListener('click', () => {
    if (searchInput) searchInput.value = ''
    currentFilter = 'all'
    for (const btn of filterButtons) btn.setAttribute('aria-pressed', String(btn.dataset.ptocFilter === 'all'))
    applyFilter(true)
    searchInput?.focus()
  })

  shell.addEventListener('click', event => {
    const jump = event.target.closest('[data-ptoc-jump]')
    if (!jump) return
    event.preventDefault()
    const target = shell.querySelector('#' + CSS.escape(jump.dataset.ptocJump))
    const heading = target?.querySelector('h3') ?? target
    heading?.focus({ preventScroll: true })
    target?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  })

  applyFilter(false)
}
