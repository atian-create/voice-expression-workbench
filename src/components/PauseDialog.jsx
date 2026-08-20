import PauseCircle from 'lucide-react/dist/esm/icons/circle-pause.mjs'

export function PauseDialog({ seconds, onContinue, onFinish }) {
  return (
    <div className="dialog-backdrop" role="presentation">
      <div className="pause-dialog" role="dialog" aria-labelledby="pause-title">
        <PauseCircle size={32} strokeWidth={1.5} />
        <div className="pause-copy">
          <span className="pause-duration">已经停顿 {seconds.toFixed(1)} 秒</span>
          <h2 id="pause-title">慢慢想，不着急</h2>
          <p>准备好后可以直接继续说，也可以结束这次表达。</p>
        </div>
        <div>
          <button className="secondary-control" onClick={onContinue}>继续表达</button>
          <button className="primary-control" onClick={onFinish}>结束本次表达</button>
        </div>
      </div>
    </div>
  )
}
