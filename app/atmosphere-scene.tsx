"use client"
import { useEffect, useRef, useState } from 'react'
export default function AtmosphereScene({ active }: { active: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => {
    const element = video.current
    if (!element || !active) return
    async function startVideo(player: HTMLVideoElement) {
      try { await player.play() }
      catch { setUnavailable(true) }
    }
    void startVideo(element)
  }, [active])
  return <div className="atmosphere-scene" aria-hidden="true">
    <div className="scene-poster"/>
    {active && !unavailable && <video className="scene-video" ref={video} src="/video/rain-window.mp4" poster="/video/rain-window.jpg" autoPlay muted playsInline loop preload="none" onError={() => setUnavailable(true)}/>}
    <div className="scene-color"/>
    <div className="scene-shade"/>
    <div className="scene-warmth"/>
    <div className="scene-motes">{Array.from({ length: 12 }, (_, index) => <i key={index} style={{ '--mote-index': index, '--mote-bottom': `${(index % 4) * 17 - 12}%` } as React.CSSProperties}/>)}</div>
    <div className="scene-grain"/>
  </div>
}
