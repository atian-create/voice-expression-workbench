import { useState } from 'react'
import { topics } from './data'
import { useSpeechCoach } from './hooks/useSpeechCoach'
import { TopicRail } from './components/TopicRail'
import { TranscriptCanvas } from './components/TranscriptCanvas'
import { CoachRail } from './components/CoachRail'
import { PauseDialog } from './components/PauseDialog'

export function App() {
  const [topic, setTopic] = useState(topics[0])
  const coach = useSpeechCoach()

  const chooseTopic = (nextTopic) => {
    coach.reset()
    setTopic(nextTopic)
  }

  return (
    <div className="app-shell">
      <TopicRail selected={topic} onSelect={chooseTopic} />
      <TranscriptCanvas topic={topic} coach={coach} />
      <CoachRail coach={coach} topic={topic} />
      {coach.pauseDialog && (
        <PauseDialog seconds={coach.pauseSeconds} onContinue={coach.continueSpeaking} onFinish={coach.finish} />
      )}
    </div>
  )
}
