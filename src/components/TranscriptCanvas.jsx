import Mic from 'lucide-react/dist/esm/icons/mic.mjs'
import Play from 'lucide-react/dist/esm/icons/play.mjs'
import RotateCcw from 'lucide-react/dist/esm/icons/rotate-ccw.mjs'
import Square from 'lucide-react/dist/esm/icons/square.mjs'
import { formatTime } from '../utils'

function Waveform({ active }) {
  const bars = Array.from({ length: 74 }, (_, index) => 5 + ((index * 11) % 25))
  return (
    <div className={`waveform ${active ? 'active' : ''}`} aria-label="声音波形">
      {bars.map((height, index) => <i key={index} style={{ height }} />)}
    </div>
  )
}

function MarkedTranscript({ transcript, interim, pauses }) {
  if (!transcript && !interim) {
    return <p className="empty-transcript">开口以后，你说的话会出现在这里。停顿和卡顿也会被温和地标出来。</p>
  }
  const chunks = transcript.split(/(?<=[。！？])/).filter(Boolean)
  return (
    <div className="transcript-text">
      {chunks.map((chunk, index) => (
        <p key={`${chunk}-${index}`}>
          {chunk.replace(/(嗯+|呃+|那个|就是说)/g, '「$1」')}
          {index === 2 && pauses.length > 0 && <span className="pause-mark">停顿 {pauses.at(-1).seconds.toFixed(1)} 秒</span>}
        </p>
      ))}
      {interim && <p className="interim">{interim}</p>}
    </div>
  )
}

export function TranscriptCanvas({ topic, coach }) {
  const active = coach.status === 'recording'
  const hasContent = Boolean(coach.transcript || coach.interim)
  return (
    <main className={`speaking-canvas ${hasContent ? 'has-content' : ''}`}>
      <header className="session-head">
        <div>
          <span className="section-label">当前主题</span>
          <h1>{topic.title}</h1>
        </div>
        <div className="session-state">
          <span className={active ? 'listening' : ''}>{active ? '● 正在聆听' : coach.status === 'finished' ? '表达已完成' : '准备开始'}</span>
          <strong>{formatTime(coach.elapsed)}</strong>
          <small>已用时</small>
        </div>
      </header>

      <section className="wave-section">
        <Waveform active={active} />
        <div className="wave-time"><span>0:00</span><span>0:30</span><span>1:00</span><span>1:30</span><span>2:00</span></div>
      </section>

      <section className="manuscript">
        <MarkedTranscript transcript={coach.transcript} interim={coach.interim} pauses={coach.pauses} />
      </section>

      {coach.message && <div className="browser-message">{coach.message}</div>}

      <footer className="record-controls">
        {coach.status === 'idle' && (
          <>
            <button className="primary-control" onClick={coach.start}><Mic size={18} /> 开始表达</button>
            <button className="secondary-control" onClick={coach.startDemo}><Play size={17} /> 体验示例</button>
          </>
        )}
        {active && <button className="finish-control" onClick={coach.finish}><Square size={16} /> 完成表达</button>}
        {coach.status === 'finished' && <button className="secondary-control" onClick={coach.reset}><RotateCcw size={17} /> 再练一次</button>}
      </footer>
    </main>
  )
}
