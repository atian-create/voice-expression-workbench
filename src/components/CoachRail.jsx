import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right.mjs'
import Check from 'lucide-react/dist/esm/icons/check.mjs'
import Circle from 'lucide-react/dist/esm/icons/circle.mjs'
import Lightbulb from 'lucide-react/dist/esm/icons/lightbulb.mjs'
import Quote from 'lucide-react/dist/esm/icons/quote.mjs'
import MessageCircleMore from 'lucide-react/dist/esm/icons/message-circle-more.mjs'
import ScanText from 'lucide-react/dist/esm/icons/scan-text.mjs'
import { outline } from '../data'
import { analyzeExpressionStyle, analyzeSpeech, getCoachPrompts, getContentMirror, getExpressionStage } from '../utils'

export function CoachRail({ coach, topic }) {
  const liveText = `${coach.transcript} ${coach.interim}`.trim()
  const report = analyzeSpeech(liveText, coach.elapsed, coach.pauses)
  const style = analyzeExpressionStyle(liveText)
  const contentMirror = getContentMirror(liveText, topic.title)
  const prompts = getCoachPrompts(liveText)
  const currentStage = getExpressionStage(liveText)

  return (
    <aside className="coach-rail">
      <h2>练习指导</h2>
      {coach.status === 'finished' ? (
        <section className="report-summary">
          <Quote size={18} />
          <strong>这次表达已经完成</strong>
          <p>{report.summary}</p>
          <div className="report-numbers">
            <span><b>{report.words}</b> 字</span>
            <span><b>{report.pace}</b> 字/分钟</span>
            <span><b>{report.pauses}</b> 次停顿</span>
          </div>
        </section>
      ) : (
        <section className={`current-expression ${coach.status === 'recording' ? 'is-live' : ''}`}>
          <div className="current-expression-label">
            <span className={coach.status === 'recording' ? 'status-dot active' : 'status-dot'} />
            {coach.status === 'recording' ? '实时表达镜像 · 你现在在讲' : '开始后，这里会实时告诉你'}
          </div>
          <strong>{contentMirror.title}</strong>
          <p className="recent-speech">{contentMirror.recent}</p>
          <div className="current-task">
            <span>目前的表达动作</span>
            <b>{currentStage.title}</b>
          </div>
        </section>
      )}

      <section className="style-mirror-section">
        <div className="style-heading">
          <div><ScanText size={17} /><h3>你的表达方式</h3></div>
          <span>实时更新</span>
        </div>
        <div className="style-verdict">
          <strong>{style.styleName}</strong>
          <p>{style.styleReason}</p>
        </div>
        <div className="trait-grid">
          {style.traits.map((trait) => (
            <div className={trait.active ? 'trait active' : 'trait'} key={trait.label}>
              <span>{trait.label}</span>
              <b>{trait.value}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="speech-habits-section">
        <div className="style-heading">
          <div><MessageCircleMore size={17} /><h3>口头习惯</h3></div>
          <span>平均句长 {style.averageSentence || 0} 字</span>
        </div>
        {style.habits.length ? (
          <div className="habit-list">
            {style.habits.slice(0, 4).map((habit) => (
              <span key={habit.label}>“{habit.label}” <b>{habit.count} 次</b></span>
            ))}
          </div>
        ) : (
          <p className="empty-habits">暂时没有检测到明显口头禅。</p>
        )}
      </section>

      <section className="pace-section">
        <div className="section-row"><h3>说话节奏</h3><span>{report.pace > 260 ? '偏快' : report.pace > 0 ? '适中' : '待检测'}</span></div>
        <div className="pace-meter"><i /><i /><i className="current" /><i /><i /></div>
        <p>{report.pace ? `约 ${report.pace} 字/分钟` : '开口后开始计算'}</p>
      </section>

      <section className="outline-section">
        <h3>表达大纲进度</h3>
        <ol>
          {outline.map((item, index) => (
            <li className={index < currentStage.index ? 'done' : index === currentStage.index ? 'current' : ''} key={item.title}>
              <span>{index < currentStage.index ? <Check size={14} /> : <Circle size={14} />}</span>
              <div>
                <strong>{item.title}</strong>
                {index === currentStage.index && <em>正在表达</em>}
                <p>{index === currentStage.index ? currentStage.goal : item.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="prompt-section">
        <h3>接下来可以补充</h3>
        {prompts.map((prompt, index) => (
          <button className={index === 0 ? 'recommended' : ''} key={prompt}><Lightbulb size={17} /><span>{prompt}</span><ArrowRight size={17} /></button>
        ))}
      </section>
    </aside>
  )
}
