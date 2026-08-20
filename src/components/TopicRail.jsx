import Mic2 from 'lucide-react/dist/esm/icons/mic-2.mjs'
import Settings2 from 'lucide-react/dist/esm/icons/settings-2.mjs'
import Sparkles from 'lucide-react/dist/esm/icons/sparkles.mjs'
import { topics } from '../data'

export function TopicRail({ selected, onSelect }) {
  return (
    <aside className="topic-rail">
      <div className="brand">说清楚</div>
      <h2>今日练习</h2>
      <nav className="topic-list" aria-label="练习主题">
        {topics.map((topic) => (
          <button
            className={`topic-item ${selected.id === topic.id ? 'active' : ''}`}
            key={topic.id}
            onClick={() => onSelect(topic)}
          >
            <span>{topic.id}. {topic.title}</span>
            <small>{topic.hint}</small>
          </button>
        ))}
      </nav>
      <div className="rail-tools" aria-label="工具">
        <Mic2 size={20} className="accent" />
        <Sparkles size={20} />
        <Settings2 size={20} />
      </div>
    </aside>
  )
}
