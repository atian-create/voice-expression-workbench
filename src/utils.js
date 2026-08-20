export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0')
  const secs = (seconds % 60).toString().padStart(2, '0')
  return `${mins}:${secs}`
}

export function countChineseWords(text) {
  return text.replace(/[\s，。！？、；：“”‘’（）,.!?;:]/g, '').length
}

export function analyzeSpeech(text, elapsed, pauses) {
  const words = countChineseWords(text)
  const minutes = Math.max(elapsed / 60, 0.25)
  const pace = Math.round(words / minutes)
  const fillers = text.match(/(嗯+|呃+|那个|就是说|然后)/g) || []
  const sentences = text.split(/[。！？]/).filter(Boolean)
  const longest = sentences.reduce((max, item) => Math.max(max, countChineseWords(item)), 0)

  return {
    words,
    pace,
    fillers: fillers.length,
    pauses: pauses.length,
    longest,
    clarity: words > 120 ? 86 : words > 60 ? 76 : 68,
    summary:
      words > 120
        ? '你的观点已经形成完整脉络，接下来重点练习收束结论。'
        : '你已经说出了核心观点，再补一个真实例子，内容会更有说服力。',
  }
}

const expressionStages = [
  {
    index: 0,
    title: '提出主题和核心观点',
    goal: '先说清楚你想讨论什么，以及这件事为什么值得听。',
    question: '这件事为什么重要？你真正的判断是什么？',
    prompts: ['说出你最想表达的观点', '解释这件事为什么重要', '指出大家常见的误解'],
  },
  {
    index: 1,
    title: '讲个人经历或具体场景',
    goal: '把时间、场景和困难说具体，让听众看见发生了什么。',
    question: '当时发生了什么？你有什么感受或困惑？',
    prompts: ['先举一个真实例子', '补充当时你的感受', '说出最困难的那个瞬间'],
  },
  {
    index: 2,
    title: '解释原因和解决方法',
    goal: '说清楚你后来发现了什么，以及你是怎样解决这个问题的。',
    question: '为什么会这样？你的方法可以分成哪几步？',
    prompts: ['解释为什么会这样', '提炼一个具体方法', '说出改变前后的差别'],
  },
  {
    index: 3,
    title: '收束观点和结论',
    goal: '把前面的内容压成一句结论，再给听众一个可以采取的行动。',
    question: '你最终想让听众记住什么？下一步可以怎么做？',
    prompts: ['用一句话总结观点', '给听众一个行动建议', '说出你现在最相信的结论'],
  },
]

export function getExpressionStage(text) {
  const clean = text.trim()
  const length = countChineseWords(clean)
  const latest = clean.slice(-90)

  if (!clean) return expressionStages[0]
  if (/(总之|最后|归根结底|所以我认为|我的结论|最想告诉|记住的是|现在我相信)/.test(latest) || length > 220) {
    return expressionStages[3]
  }
  if (/(因为|所以|关键在于|方法是|首先|其次|解决|原因|后来我发现|我开始|改变了)/.test(latest) || length > 115) {
    return expressionStages[2]
  }
  if (/(有一次|当时|以前|曾经|我记得|刚开始|那时候|经历|遇到|发生)/.test(latest) || length > 45) {
    return expressionStages[1]
  }
  return expressionStages[0]
}

export function getCoachPrompts(text) {
  return getExpressionStage(text).prompts
}

const habitPatterns = [
  { label: '嗯', pattern: /嗯+/g },
  { label: '呃', pattern: /呃+/g },
  { label: '然后', pattern: /然后/g },
  { label: '就是', pattern: /就是/g },
  { label: '其实', pattern: /其实/g },
  { label: '我觉得', pattern: /我觉得/g },
  { label: '那个', pattern: /那个/g },
  { label: '你知道', pattern: /你知道/g },
]

function matchCount(text, pattern) {
  return (text.match(pattern) || []).length
}

export function analyzeExpressionStyle(text) {
  const clean = text.trim()
  const words = countChineseWords(clean)
  const sentences = clean.split(/[。！？!?]/).map((item) => item.trim()).filter(Boolean)
  const averageSentence = sentences.length
    ? Math.round(sentences.reduce((sum, sentence) => sum + countChineseWords(sentence), 0) / sentences.length)
    : 0

  const habits = habitPatterns
    .map((item) => ({ label: item.label, count: matchCount(clean, item.pattern) }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)

  const colloquialCount = matchCount(clean, /(我觉得|其实|就是说|说白了|简单来说|你会发现|你看|比如|咱们|挺|特别)/g)
  const exampleCount = matchCount(clean, /(我记得|有一次|当时|以前|曾经|刚开始|后来|我遇到|我的经历|比如我|举个例子)/g)
  const citationCount = matchCount(clean, /(《[^》]+》|有句话|说过|书里|研究表明|数据显示|根据.+?(研究|报告)|古人说|俗话说)/g)
  const concreteCount = matchCount(clean, /(今天|昨天|那天|当时|公司|客户|朋友|同事|家里|学校|社群|评论区|第一次|一个月|一年|\d+)/g)
  const methodCount = matchCount(clean, /(方法|步骤|首先|其次|最后|关键在于|解决|做法|第一|第二)/g)
  const firstPersonCount = matchCount(clean, /(我|我们|我的)/g)

  const plainScore = Math.max(0, Math.min(100, 42 + colloquialCount * 13 + (averageSentence > 0 && averageSentence < 28 ? 18 : 0) - (averageSentence > 45 ? 18 : 0)))
  const groundedScore = Math.max(0, Math.min(100, 18 + exampleCount * 24 + concreteCount * 10 + Math.min(firstPersonCount, 4) * 5))

  let styleName = '表达风格正在形成'
  let styleReason = '继续说几句后，会根据你的用词、句式和素材判断。'
  if (words >= 18) {
    if (citationCount >= 1) {
      styleName = '引经据典型'
      styleReason = '你会借用书、数据或他人的观点来支撑表达。'
    } else if (exampleCount >= 1 && firstPersonCount >= 2) {
      styleName = '个人案例型'
      styleReason = '你习惯从自己的经历出发，再带出观点。'
    } else if (methodCount >= 2) {
      styleName = '方法拆解型'
      styleReason = '你倾向于把观点整理成原因、步骤和做法。'
    } else if (plainScore >= 70) {
      styleName = '大白话聊天型'
      styleReason = '用词口语化、句子较短，听起来像面对面聊天。'
    } else {
      styleName = '观点思考型'
      styleReason = '你更习惯先解释自己的判断和思考过程。'
    }
  }

  return {
    words,
    averageSentence,
    habits,
    styleName,
    styleReason,
    traits: [
      { label: '大白话', value: plainScore >= 70 ? '明显' : plainScore >= 50 ? '适中' : '偏少', active: plainScore >= 70 },
      { label: '接地气', value: groundedScore >= 65 ? '较强' : groundedScore >= 40 ? '正在形成' : '暂未体现', active: groundedScore >= 65 },
      { label: '自己的案例', value: exampleCount ? `${exampleCount} 处` : '还没有', active: exampleCount > 0 },
      { label: '引经据典', value: citationCount ? `${citationCount} 处` : '还没有', active: citationCount > 0 },
    ],
  }
}

export function getContentMirror(text, topicTitle) {
  const stage = getExpressionStage(text)
  const clean = text.trim()
  const recentSentence = clean.split(/[。！？!?]/).map((item) => item.trim()).filter(Boolean).at(-1) || ''
  const stageActions = [
    '给出自己的判断',
    '用经历说明这个主题',
    '解释背后的原因和方法',
    '收束前面的观点并给出结论',
  ]

  return {
    title: clean ? `围绕「${topicTitle}」${stageActions[stage.index]}` : `准备围绕「${topicTitle}」开口`,
    recent: recentSentence ? `刚刚说到：${recentSentence.slice(-46)}` : '开口后，这里会用一句话概括你正在讲什么。',
  }
}
