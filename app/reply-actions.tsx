"use client"
import { useState } from 'react'
export default function ReplyActions({ text, canRegenerate, onRegenerate }: { text: string; canRegenerate: boolean; onRegenerate: () => void }) {
  const [copyStatus, setCopyStatus] = useState('复制')
  async function copyReply() {
    try { await navigator.clipboard.writeText(text); setCopyStatus('已复制') }
    catch { setCopyStatus('复制失败，请手动选择文字') }
  }
  return <div className="reply-actions"><button onClick={copyReply} aria-label="复制回复">{copyStatus}</button>{canRegenerate && <button onClick={onRegenerate}>↻ 重新回答</button>}<span role="status" className="sr-only">{copyStatus === '复制' ? '' : copyStatus}</span></div>
}
