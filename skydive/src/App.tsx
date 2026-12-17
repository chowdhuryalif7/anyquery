import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  LayoutDashboard,
  Mic,
  Pause,
  Plus,
  Search,
  Settings,
  Sparkles,
  Volume2,
  X,
  Zap,
} from 'lucide-react'
import './App.css'

type SpeechRecognitionEvent = Event & {
  results: ArrayLike<{ 0: { transcript: string } }>
}

type SpeechRecognitionInstance = {
  continuous: boolean
  interimResults: boolean
  lang: string
  start: () => void
  stop: () => void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance

const initialAutomations = [
  { id: 1, name: 'Morning briefing', detail: 'Every weekday at 8:00 AM', status: 'running', icon: 'sun' },
  { id: 2, name: 'Daily standup', detail: 'Slack · 9:30 AM', status: 'running', icon: 'team' },
  { id: 3, name: 'Lead enrichment', detail: 'When a new lead arrives', status: 'paused', icon: 'spark' },
]

const activityItems = [
  { id: 1, name: 'Morning briefing', time: '2 min ago', status: 'Completed', color: '#b8ef7c' },
  { id: 2, name: 'Create weekly report', time: '18 min ago', status: 'Completed', color: '#b8ef7c' },
  { id: 3, name: 'Email triage', time: '1 hr ago', status: 'Failed', color: '#ff8c7c' },
]

function App() {
  const [voiceActive, setVoiceActive] = useState(false)
  const [voiceText, setVoiceText] = useState('Say a command...')
  const [automations, setAutomations] = useState(initialAutomations)
  const [toast, setToast] = useState('')
  const [activeNav, setActiveNav] = useState('Dashboard')
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const startVoice = () => {
    const speechWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor
      webkitSpeechRecognition?: SpeechRecognitionConstructor
    }
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition

    if (!Recognition) {
      setVoiceText('Voice recognition is not supported')
      setToast('Try Chrome or Edge for voice commands')
      return
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
      setVoiceActive(false)
      return
    }

    const recognition = new Recognition()
    let finalTranscript = ''
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognition.onresult = (event) => {
      const result = event.results[0]?.[0]?.transcript || ''
      finalTranscript = result
      setVoiceText(result)
    }
    recognition.onend = () => {
      setVoiceActive(false)
      recognitionRef.current = null
      const transcript = finalTranscript.trim().toLowerCase()
      if (!transcript) return
      if (transcript.includes('pause')) {
        setAutomations((items) => items.map((item, index) => index === 0 ? { ...item, status: 'paused' } : item))
        setToast('Morning briefing paused')
      } else if (transcript.includes('run') || transcript.includes('start')) {
        setAutomations((items) => items.map((item, index) => index === 0 ? { ...item, status: 'running' } : item))
        setToast('Morning briefing started')
      } else if (transcript.includes('create') || transcript.includes('new')) {
        setAutomations((items) => [
          ...items,
          { id: Date.now(), name: 'New voice automation', detail: 'Created by voice', status: 'paused', icon: 'spark' },
        ])
        setToast('New automation created')
      } else {
        setToast(`Command received: "${finalTranscript}"`)
      }
    }
    recognition.onerror = () => {
      setVoiceText('Could not hear that')
      setVoiceActive(false)
      recognitionRef.current = null
    }
    recognition.start()
    recognitionRef.current = recognition
    setVoiceActive(true)
    setVoiceText('Listening...')
  }

  const toggleAutomation = (id: number) => {
    setAutomations((items) =>
      items.map((item) =>
        item.id === id ? { ...item, status: item.status === 'running' ? 'paused' : 'running' } : item,
      ),
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Sparkles size={18} strokeWidth={2.4} /></div>
          <span>Skydive</span>
        </div>

        <nav className="main-nav" aria-label="Main navigation">
          {[
            { label: 'Dashboard', icon: LayoutDashboard },
            { label: 'Automations', icon: Zap },
            { label: 'Activity', icon: Activity },
          ].map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={activeNav === label ? 'nav-item active' : 'nav-item'}
              onClick={() => setActiveNav(label)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item"><CircleHelp size={18} /><span>Help center</span></button>
          <button className="nav-item"><Settings size={18} /><span>Settings</span></button>
          <div className="profile">
            <div className="avatar">AL</div>
            <div>
              <strong>Alex Lee</strong>
              <span>Personal workspace</span>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="search-box">
            <Search size={17} />
            <span>Search</span>
            <kbd>⌘ K</kbd>
          </div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications"><Bell size={19} /></button>
            <button className="add-button" onClick={() => setToast('New automation draft opened')}><Plus size={17} /> New automation</button>
          </div>
        </header>

        <div className="content">
          <section className="page-heading">
            <div>
              <p className="eyebrow">OVERVIEW</p>
              <h1>Good morning, Alex</h1>
            </div>
            <button className={voiceActive ? 'voice-button listening' : 'voice-button'} onClick={startVoice}>
              <Mic size={17} />
              {voiceActive ? 'Listening' : 'Voice command'}
            </button>
          </section>

          <section className="stats-grid">
            <article className="stat-card">
              <div className="stat-icon lime"><Zap size={19} /></div>
              <div><span>Automations</span><strong>12</strong></div>
              <small>+2 this week</small>
            </article>
            <article className="stat-card">
              <div className="stat-icon blue"><Check size={19} /></div>
              <div><span>Tasks completed</span><strong>248</strong></div>
              <small>+18 today</small>
            </article>
            <article className="stat-card">
              <div className="stat-icon peach"><Clock3 size={19} /></div>
              <div><span>Time saved</span><strong>16.4h</strong></div>
              <small>This month</small>
            </article>
          </section>

          <div className="dashboard-grid">
            <section className="panel automations-panel">
              <div className="panel-header">
                <div>
                  <p className="panel-kicker">WORKFLOWS</p>
                  <h2>Active automations</h2>
                </div>
                <button className="text-button" onClick={() => setToast('Showing all automations')}>View all</button>
              </div>
              <div className="automation-list">
                {automations.map((item) => (
                  <article className="automation-row" key={item.id}>
                    <div className={`automation-icon ${item.icon}`}>
                      {item.icon === 'sun' ? <Volume2 size={18} /> : item.icon === 'team' ? <Activity size={18} /> : <Sparkles size={18} />}
                    </div>
                    <div className="automation-copy">
                      <strong>{item.name}</strong>
                      <span>{item.detail}</span>
                    </div>
                    <span className={`status ${item.status}`}><i />{item.status}</span>
                    <button className="row-action" aria-label={`Toggle ${item.name}`} onClick={() => toggleAutomation(item.id)}>
                      {item.status === 'running' ? <Pause size={16} /> : <Zap size={16} />}
                    </button>
                  </article>
                ))}
              </div>
            </section>

            <section className="panel voice-panel">
              <div className="panel-header">
                <div>
                  <p className="panel-kicker">SKYDIVE AI</p>
                  <h2>Voice assistant</h2>
                </div>
              </div>
              <button className={voiceActive ? 'voice-orb active' : 'voice-orb'} onClick={startVoice} aria-label="Start voice command">
                <div className="orb-rings"><Mic size={24} /></div>
              </button>
              <div className="voice-status">
                <span>{voiceActive ? 'Listening...' : 'Ready'}</span>
                <p>{voiceText}</p>
              </div>
            </section>

            <section className="panel activity-panel">
              <div className="panel-header">
                <div>
                  <p className="panel-kicker">RECENT</p>
                  <h2>Activity</h2>
                </div>
                <button className="text-button" onClick={() => setToast('Showing all activity')}>View all</button>
              </div>
              <div className="activity-list">
                {activityItems.map((item) => (
                  <article className="activity-row" key={item.id}>
                    <div className="activity-dot" style={{ background: item.color }}><Check size={12} /></div>
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.time}</span>
                    </div>
                    <span className={item.status === 'Failed' ? 'activity-status failed' : 'activity-status'}>{item.status}</span>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      {toast && (
        <div className="toast">
          <Check size={16} />
          <span>{toast}</span>
          <button onClick={() => setToast('')} aria-label="Dismiss"><X size={15} /></button>
        </div>
      )}
    </div>
  )
}

export default App
