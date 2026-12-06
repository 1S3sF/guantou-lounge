"use client"
import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import Link from 'next/link'
import ChatHistory from './chat-history'
import ReplyActions from './reply-actions'
import RoleAvatar from './role-avatar'
import AtmosphereScene from './atmosphere-scene'
import { useAtmosphere } from './use-atmosphere'
import { CHAT_ROLES as ROLES } from './chat-roles'
import { readChatStream } from './chat-stream'
import { getVisibleReply } from './visible-reply'
type Message = { role: 'user' | 'assistant'; content: string }
type Session = { id: string; role: number; title: string; conversationId: string; messages: Message[]; updatedAt?: number }
const STORAGE_KEY = 'can-lounge-sessions-v1'
const ACTIVE_KEY = 'can-lounge-active-v1'
const SCROLL_THRESHOLD = 96

function makeSession(role = 0): Session {
  return { id: crypto.randomUUID(), role, title: '一段新的闲聊', conversationId: '', messages: [], updatedAt: Date.now() }
}
// This page coordinates session and stream state; history and reply controls render in separate components.
export default function Lounge() {
  const atmosphere = useAtmosphere()
  const [greeting, setGreeting] = useState(0)
  const [sessions, setSessions] = useState<Session[]>([])
  const [activeId, setActiveId] = useState('')
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)
  const [retryText, setRetryText] = useState('')
  const [awayFromBottom, setAwayFromBottom] = useState(false)
  const conversation = useRef<HTMLDivElement>(null)
  const followReply = useRef(true)
  const abort = useRef<AbortController | null>(null)
  const session = sessions.find(item => item.id === activeId)
  const roleIndex = session?.role || 0
  const role = ROLES[roleIndex]
  const hasMessages = !!session?.messages.length
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as Session[]
      const valid = saved.filter(item => typeof item.id === 'string' && Array.isArray(item.messages) && Number.isInteger(item.role) && item.role >= 0 && item.role < ROLES.length)
      const initial = valid.length ? valid : [makeSession()]
      setSessions(initial); setActiveId(initial.find(item => item.id === localStorage.getItem(ACTIVE_KEY))?.id || initial[0].id)
    } catch { const initial = makeSession(); setSessions([initial]); setActiveId(initial.id); setError('本地聊天记录未能读取，已开始新对话。') }
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions)) }
    catch { setError('浏览器无法保存记录，本次仍可继续聊天。') }
  }, [sessions, ready])
  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(ACTIVE_KEY, activeId) }
    catch { setError('浏览器无法保存当前对话。') }
  }, [activeId, ready])
  useEffect(() => { followReply.current = true; setAwayFromBottom(false); scrollToLatest() }, [activeId])
  useEffect(() => {
    if (followReply.current && conversation.current) conversation.current.scrollTop = conversation.current.scrollHeight
  }, [session?.messages, busy])
  useEffect(() => {
    const element = conversation.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      if (followReply.current) element.scrollTop = element.scrollHeight
      else trackScroll()
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  function scrollToLatest() {
    followReply.current = true; setAwayFromBottom(false)
    requestAnimationFrame(() => {
      if (conversation.current) conversation.current.scrollTop = conversation.current.scrollHeight
    })
  }
  function trackScroll() {
    const element = conversation.current
    if (!element) return
    const isNearBottom = element.scrollHeight - element.scrollTop - element.clientHeight <= SCROLL_THRESHOLD
    followReply.current = isNearBottom; setAwayFromBottom(!isNearBottom)
  }
  function selectSession(id: string) { setGreeting(0); setActiveId(id); setError(''); setRetryText(''); setDraft('') }
  function deleteSession(id: string) {
    const remaining = sessions.filter(item => item.id !== id)
    const next = remaining.length ? remaining : [makeSession()]
    setSessions(next)
    if (id === activeId) selectSession(next[0].id)
  }
  function updateSession(id: string, change: Partial<Session>) {
    setSessions(items => items.map(item => item.id === id ? { ...item, ...change } : item))
  }
  function startSession(roleIndex = session?.role || 0) {
    if (busy) return
    const next = makeSession(roleIndex)
    setSessions(items => [next, ...items]); selectSession(next.id)
  }
  // One turn coordinates streaming UI, conversation identity and cancellation as one transaction.
  async function sendMessage(text = draft, mode: 'send' | 'retry' | 'regenerate' = 'send') {
    if (!session || busy || !text.trim()) return
    const current = session
    const baseMessages = mode === 'send' ? [...current.messages, { role: 'user' as const, content: text.trim() }] : current.messages.slice(0, mode === 'regenerate' ? -1 : undefined)
    const messages: Message[] = [...baseMessages, { role: 'assistant', content: '' }]
    updateSession(current.id, { messages, updatedAt: Date.now(), title: current.messages.length ? current.title : text.trim().slice(0, 18) })
    if (mode === 'send') setDraft('')
    setError(''); setRetryText(''); setBusy(true); scrollToLatest()
    const controller = new AbortController(); abort.current = controller
    let answer = ''; let conversationId = current.conversationId
    try {
      const requestText = mode === 'regenerate' ? `请重新回答上一条用户消息，给出一个新的版本，不解释重答过程。上一条用户消息：${text.trim()}` : text.trim()
      const query = !conversationId && current.role !== 0 ? `请切换到${ROLES[current.role].name}，直接以该角色回应：${requestText}` : requestText
      const response = await fetch('/api/chat-messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, user: current.id, conversation_id: conversationId || undefined }), signal: controller.signal })
      await readChatStream(response, event => {
        conversationId = event.conversation_id || conversationId
        if (event.event === 'message_replace') answer = event.answer || ''
        else if (event.event === 'message' || event.event === 'agent_message') answer += event.answer || ''
        updateSession(current.id, { conversationId, messages: [...messages.slice(0, -1), { role: 'assistant', content: getVisibleReply(answer) }] })
      })
      if (!getVisibleReply(answer).trim()) throw new Error('这次没有收到文字回复，请再试一次。')
    } catch (problem) {
      if (problem instanceof Error && problem.name === 'AbortError') setError('已停止生成。')
      else setError(problem instanceof Error ? problem.message : '连接失败，请稍后再试。')
      if (!getVisibleReply(answer).trim()) {
        updateSession(current.id, { conversationId, messages: mode === 'regenerate' ? current.messages : baseMessages })
        if (!(problem instanceof Error && problem.name === 'AbortError')) setRetryText(mode === 'regenerate' ? '' : text.trim())
      }
    } finally { setBusy(false); abort.current = null }
  }
  return <div className={`lounge ${hasMessages ? 'is-chatting' : 'is-welcome'}`} data-role={roleIndex} data-motion={atmosphere.active ? 'on' : 'off'} style={{ '--accent': role.color, '--role-tint': role.tint, '--role-backdrop': role.backdrop } as React.CSSProperties}>
    <aside className="sidebar">
      <Link className="brand" href="/">罐头<span>小馆</span><small>THE LITTLE NIGHT SHOP</small></Link>
      <button className="new-chat" onClick={() => startSession()} disabled={busy}>＋ 开一段新闲聊 <span>↗</span></button>
      <div className="section-label">今晚，想和谁聊？</div>
      <nav className="roles">{ROLES.map((item, index) => <button key={item.name} aria-label={`${item.name}，${item.title}`} style={{ '--portrait-tint': item.tint, '--portrait-accent': item.color } as React.CSSProperties} disabled={busy} className={session?.role === index ? 'role selected' : 'role'} onClick={() => startSession(index)}><span className="role-icon"><RoleAvatar roleIndex={index}/></span><span><strong>{item.name}</strong><small>{item.title}</small></span><i>{session?.role === index ? '●' : '↗'}</i></button>)}</nav>
      <div className="section-label history-label">聊天记录 <span>{sessions.length}</span></div>
      <ChatHistory items={sessions} activeId={activeId} disabled={busy} onSelect={selectSession} onRename={(id, title) => updateSession(id, { title })} onDelete={deleteSession}/>
      <div className="sidebar-note"><span className="green-dot"/> 罐头小馆<small>聊天记录仅保存在当前浏览器</small></div>
    </aside>
    <main>
      <AtmosphereScene active={atmosphere.active}/>
      <header><div className="header-identity"><span className="header-avatar"><RoleAvatar roleIndex={roleIndex}/></span><strong>{role.name}</strong><button className="atmosphere-toggle" onClick={atmosphere.toggleAtmosphere} disabled={atmosphere.reduced} aria-pressed={atmosphere.enabled && !atmosphere.reduced} aria-label={atmosphere.enabled ? '关闭画面动效' : '开启画面动效'} title={atmosphere.reduced ? '系统已启用减少动态效果' : atmosphere.preferenceError || '雨夜视频与角色动效'}><span aria-hidden="true">◉</span><span>{atmosphere.reduced ? '静态' : atmosphere.enabled ? '动效开' : '动效关'}</span></button></div></header>
      <div className="conversation" ref={conversation} onScroll={trackScroll}>
        {!session?.messages.length ? <section className="welcome" key={session?.id}><div className="eyebrow">{role.label}</div><div className="illustration"><span className="star star-one">✧</span><div className="cat-face"><button className="portrait-greeting" title="点一下，打个招呼" aria-label={`和${role.name}打个招呼`} onClick={() => setGreeting(value => value + 1)} key={greeting}><RoleAvatar roleIndex={roleIndex}/></button></div>{greeting > 0 && <span className="greeting-bubble" role="status" key={`greeting-${greeting}`}>{['店还开着呢，坐。', '搭子就位，随时出发。', '嗯？发现新线索了？'][roleIndex]}</span>}<span className="star star-two">✦</span><div className="orbit"/></div><h1>{role.headline}<br/><span>{role.highlight}</span></h1><p>{role.line}</p><div className="suggestions">{role.prompts.map((prompt, index) => <button key={prompt} disabled={!ready || busy} onClick={() => sendMessage(prompt)}><span>0{index + 1}</span>{prompt}<i>↗</i></button>)}</div></section>
        : <div className="messages">{session.messages.map((message, index) => <article key={index} className={`message ${message.role}`}><div className="avatar">{message.role === 'user' ? '你' : <RoleAvatar roleIndex={roleIndex}/>}</div><div className="message-main"><div className="message-name">{message.role === 'user' ? '你' : role.name}</div><div className="message-content">{message.content ? <ReactMarkdown>{message.content}</ReactMarkdown> : <span className="typing" role="status"><span className="sr-only">正在回复</span><i/><i/><i/></span>}</div>{message.role === 'assistant' && message.content && !busy && <ReplyActions text={message.content} canRegenerate={index === session.messages.length - 1} onRegenerate={() => void sendMessage(session.messages[index - 1]?.content || '', 'regenerate')}/>}</div></article>)}</div>}
      </div>
      <div className="compose-wrap">{awayFromBottom && <button className="latest-button" onClick={scrollToLatest}>↓ 回到最新消息</button>}{error && <div role="alert" className="error">{error}{retryText && !busy && <button onClick={() => void sendMessage(retryText, 'retry')}>↻ 重试</button>}</div>}<form className="composer" onSubmit={event => { event.preventDefault(); void sendMessage() }}><textarea aria-label="聊天消息" placeholder={hasMessages ? '发消息…' : role.placeholder} value={draft} maxLength={12000} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void sendMessage() } }}/><div className="composer-bottom"><span className="composer-hint">{hasMessages ? '' : role.hint}</span>{busy && <span className="draft-hint">可以先写下一句</span>}{busy ? <button type="button" aria-label="停止生成" onClick={() => abort.current?.abort()}>■</button> : <button type="submit" aria-label="发送消息" disabled={!ready || !draft.trim()}>↑</button>}</div></form><footer>Enter 发送 · Shift + Enter 换行<span>AI 的回答也可能有小迷糊</span></footer></div>
    </main>
  </div>
}
