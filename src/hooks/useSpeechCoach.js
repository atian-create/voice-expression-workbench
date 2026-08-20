import { useCallback, useEffect, useRef, useState } from 'react'
import { demoSegments } from '../data'

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
const SILENCE_THRESHOLD_SECONDS = 6

export function useSpeechCoach() {
  const [status, setStatus] = useState('idle')
  const [transcript, setTranscript] = useState('')
  const [interim, setInterim] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [pauseDialog, setPauseDialog] = useState(false)
  const [pauseSeconds, setPauseSeconds] = useState(0)
  const [pauses, setPauses] = useState([])
  const [message, setMessage] = useState('')
  const recognitionRef = useRef(null)
  const lastSpeechRef = useRef(Date.now())
  const pauseShownRef = useRef(false)
  const hasSpeechRef = useRef(false)
  const statusRef = useRef('idle')
  const demoModeRef = useRef(false)
  const demoTimersRef = useRef([])

  const clearDemoTimers = useCallback(() => {
    demoTimersRef.current.forEach(window.clearTimeout)
    demoTimersRef.current = []
  }, [])

  const touchSpeech = useCallback(() => {
    hasSpeechRef.current = true
    lastSpeechRef.current = Date.now()
    pauseShownRef.current = false
    setPauseDialog(false)
    setPauseSeconds(0)
  }, [])

  const createRecognition = useCallback(() => {
    if (!SpeechRecognition) return null
    const recognition = new SpeechRecognition()
    recognition.lang = 'zh-CN'
    recognition.continuous = true
    recognition.interimResults = true
    recognition.onresult = (event) => {
      let confirmed = ''
      let current = ''
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const value = event.results[i][0].transcript
        if (event.results[i].isFinal) confirmed += value
        else current += value
      }
      if (confirmed) {
        setTranscript((value) => `${value}${value ? ' ' : ''}${confirmed}`)
        setInterim('')
      } else {
        setInterim(current)
      }
      touchSpeech()
    }
    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setMessage('需要允许麦克风权限，或者先体验示例。')
        setStatus('idle')
        statusRef.current = 'idle'
        recognitionRef.current = null
      }
    }
    recognition.onend = () => {
      if (recognitionRef.current && statusRef.current === 'recording') {
        try { recognition.start() } catch { /* browser can still be stopping */ }
      }
    }
    return recognition
  }, [touchSpeech])

  const reset = useCallback(() => {
    clearDemoTimers()
    recognitionRef.current?.stop()
    recognitionRef.current = null
    setStatus('idle')
    statusRef.current = 'idle'
    setTranscript('')
    setInterim('')
    setElapsed(0)
    setPauseDialog(false)
    setPauseSeconds(0)
    setPauses([])
    setMessage('')
    pauseShownRef.current = false
    hasSpeechRef.current = false
    demoModeRef.current = false
  }, [clearDemoTimers])

  const start = useCallback(() => {
    clearDemoTimers()
    setMessage('')
    setStatus('recording')
    statusRef.current = 'recording'
    demoModeRef.current = false
    lastSpeechRef.current = Date.now()
    const recognition = createRecognition()
    if (!recognition) {
      setMessage('当前浏览器不支持实时识别，请使用 Chrome，或先体验示例。')
      setStatus('idle')
      statusRef.current = 'idle'
      return
    }
    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      setMessage('麦克风暂时无法启动，请稍后重试。')
      setStatus('idle')
      statusRef.current = 'idle'
      recognitionRef.current = null
    }
  }, [clearDemoTimers, createRecognition])

  const startDemo = useCallback(() => {
    reset()
    setStatus('recording')
    statusRef.current = 'recording'
    demoModeRef.current = true
    lastSpeechRef.current = Date.now()
    demoSegments.slice(0, 3).forEach((segment, index) => {
      const timer = window.setTimeout(() => {
        setTranscript((value) => `${value}${value ? ' ' : ''}${segment}`)
        touchSpeech()
        if (index === 2) {
          const pauseTimer = window.setTimeout(() => {
            setPauseSeconds(SILENCE_THRESHOLD_SECONDS)
            setPauses((value) => [...value, { at: index, seconds: SILENCE_THRESHOLD_SECONDS }])
            setPauseDialog(true)
            pauseShownRef.current = true
          }, SILENCE_THRESHOLD_SECONDS * 1000)
          demoTimersRef.current.push(pauseTimer)
        }
      }, 900 + index * 1900)
      demoTimersRef.current.push(timer)
    })
  }, [reset, touchSpeech])

  const continueSpeaking = useCallback(() => {
    setPauseDialog(false)
    setPauseSeconds(0)
    pauseShownRef.current = false
    lastSpeechRef.current = Date.now()
    setStatus('recording')
    statusRef.current = 'recording'
    if (demoModeRef.current) {
      const timer = window.setTimeout(() => {
        setTranscript((value) => `${value} ${demoSegments[3]}`)
        touchSpeech()
      }, 700)
      demoTimersRef.current.push(timer)
    }
  }, [touchSpeech])

  const finish = useCallback(() => {
    clearDemoTimers()
    recognitionRef.current?.stop()
    recognitionRef.current = null
    setPauseDialog(false)
    setInterim('')
    setStatus('finished')
    statusRef.current = 'finished'
    demoModeRef.current = false
  }, [clearDemoTimers])

  useEffect(() => {
    if (status !== 'recording') return undefined
    const timer = window.setInterval(() => {
      setElapsed((value) => value + 1)
      const silentFor = (Date.now() - lastSpeechRef.current) / 1000
      if (silentFor >= SILENCE_THRESHOLD_SECONDS && hasSpeechRef.current && !pauseShownRef.current) {
        const seconds = Math.round(silentFor * 10) / 10
        setPauseSeconds(seconds)
        setPauses((value) => [...value, { at: Date.now(), seconds }])
        setPauseDialog(true)
        pauseShownRef.current = true
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [status])

  useEffect(() => () => {
    clearDemoTimers()
    recognitionRef.current?.stop()
  }, [clearDemoTimers])

  return {
    status, transcript, interim, elapsed, pauseDialog, pauseSeconds, pauses, message,
    supported: Boolean(SpeechRecognition), start, startDemo, continueSpeaking, finish, reset,
  }
}
