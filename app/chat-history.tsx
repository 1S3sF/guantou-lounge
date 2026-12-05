"use client"
import { useState } from 'react'
type HistoryItem = { id: string; title: string; updatedAt?: number }
type HistoryProps = { items: HistoryItem[]; activeId: string; disabled: boolean; onSelect: (id: string) => void; onRename: (id: string, title: string) => void; onDelete: (id: string) => void }
export default function ChatHistory(props: HistoryProps) {
  const [editingId, setEditingId] = useState('')
  const [title, setTitle] = useState('')
  const [deletingId, setDeletingId] = useState('')
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' })
  const isToday = (item: HistoryItem) => !!item.updatedAt && new Date(item.updatedAt).toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' }) === today
  return <div className="history">{['今天', '更早'].map((label, groupIndex) => {
    const items = props.items.filter(item => isToday(item) === (groupIndex === 0)).sort((left, right) => (right.updatedAt || 0) - (left.updatedAt || 0))
    if (!items.length) return null
    return <section key={label}><h3>{label}</h3>{items.map(item => <div key={item.id} className={`history-row ${props.activeId === item.id ? 'active' : ''}`}>
      {editingId === item.id ? <form className="rename-form" onSubmit={event => { event.preventDefault(); if (title.trim()) { props.onRename(item.id, title.trim()); setEditingId('') } }}>
        <input autoFocus aria-label="对话名称" value={title} maxLength={40} onChange={event => setTitle(event.target.value)} onKeyDown={event => { if (event.key === 'Escape') setEditingId('') }}/><button aria-label="保存名称" disabled={!title.trim()}>✓</button><button type="button" aria-label="取消重命名" onClick={() => setEditingId('')}>×</button>
      </form> : <><button className="history-select" disabled={props.disabled} title={item.title} aria-current={props.activeId === item.id ? 'page' : undefined} onClick={() => props.onSelect(item.id)}><span>◌</span>{item.title}</button><div className="history-actions"><button disabled={props.disabled} aria-label={`重命名：${item.title}`} onClick={() => { setEditingId(item.id); setTitle(item.title); setDeletingId('') }}>✎</button><button disabled={props.disabled} aria-label={`删除：${item.title}`} onClick={() => { setDeletingId(item.id); setEditingId('') }}>×</button></div></>}
      {deletingId === item.id && <div className="delete-confirm" role="dialog" aria-label="删除本地对话"><p>删除“{item.title}”？<small>仅删除此浏览器的记录。</small></p><button onClick={() => setDeletingId('')}>取消</button><button disabled={props.disabled} className="confirm-delete" onClick={() => { props.onDelete(item.id); setDeletingId('') }}>确认删除</button></div>}
    </div>)}</section>
  })}</div>
}
