"use client"
import { useEffect, useRef, useState } from 'react'
const DEFAULT_VOLUME = .22
const VOLUME_KEY = 'can-lounge-music-volume-v1'
// The root layout owns this player so conversation changes never recreate the audio element.
export default function BackgroundMusic() {
  const audio = useRef<HTMLAudioElement>(null)
  const player = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(DEFAULT_VOLUME)
  const [expanded, setExpanded] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    try {
      const saved = localStorage.getItem(VOLUME_KEY)
      const restored = saved === null ? DEFAULT_VOLUME : Number(saved)
      if (Number.isFinite(restored) && restored >= 0 && restored <= 1) {
        setVolume(restored)
        if (audio.current) audio.current.volume = restored
      }
    } catch { setError('浏览器无法保存音量设置。') }
  }, [])
  useEffect(() => {
    function closePanel(event: PointerEvent) {
      if (event.target instanceof Node && !player.current?.contains(event.target)) setExpanded(false)
    }
    document.addEventListener('pointerdown', closePanel)
    return () => document.removeEventListener('pointerdown', closePanel)
  }, [])
  function changeVolume(value: number) {
    setVolume(value)
    if (audio.current) audio.current.volume = value
    try { localStorage.setItem(VOLUME_KEY, String(value)) }
    catch { setError('音量已调整，但浏览器无法保存设置。') }
  }
  async function togglePlayback() {
    const element = audio.current
    if (!element) return
    setError('')
    if (!element.paused) { element.pause(); return }
    element.volume = volume
    try { await element.play() }
    catch { setPlaying(false); setError('音乐暂时无法播放，请再点一次。') }
  }
  return <div className={`music-player ${playing ? 'is-playing' : ''}`} ref={player} role="region" aria-label="全局背景音乐" onKeyDown={event => { if (event.key === 'Escape') setExpanded(false) }}>
    <audio ref={audio} src="/audio/leave-a-light.mp3" preload="none" loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setPlaying(false); setError('音乐加载失败，请刷新后重试。') }}/>
    <button className="music-play" aria-label={playing ? '暂停背景音乐' : '播放背景音乐'} aria-pressed={playing} onClick={() => void togglePlayback()}><span aria-hidden="true">{playing ? 'Ⅱ' : '▷'}</span></button>
    <div className="music-info"><span className="music-name">留灯<span className="music-name-extra"> · 小馆电台</span></span><small>{playing ? '钢琴与夜色，轻轻作伴' : '轻柔钢琴 · 点击播放'}</small></div>
    <button className="music-volume-toggle" aria-label="调节音乐音量" aria-expanded={expanded} aria-controls="music-volume-panel" onClick={() => setExpanded(value => !value)}><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 9H8L13 5V19L8 15H4Z" strokeLinejoin="round"/>{volume > 0 ? <path d="M16 8Q21 12 16 16M18 5Q25 12 18 19" strokeLinecap="round"/> : <path d="M17 10L21 14M21 10L17 14"/>}</svg></button>
    {expanded && <div className="music-volume-panel" id="music-volume-panel"><label htmlFor="music-volume">音乐音量 <span>{Math.round(volume * 100)}%</span></label><input id="music-volume" aria-label="音乐音量" type="range" min="0" max="100" value={Math.round(volume * 100)} onChange={event => changeVolume(Number(event.target.value) / 100)}/><p>切换角色和对话时继续播放</p></div>}
    {error && <div className="music-error" role="status">{error}</div>}
  </div>
}
