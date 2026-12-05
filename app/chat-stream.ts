export type ChatEvent = { event?: string; answer?: string; conversation_id?: string; message?: string }
export async function readChatStream(response: Response, receive: (event: ChatEvent) => void) {
  if (!response.ok) {
    const problem = await response.json() as { error?: string }
    throw new Error(problem.error || '暂时无法回复，请重试。')
  }
  if (!response.body) throw new Error('没有收到回复，请重试。')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (true) {
      const { value, done } = await reader.read()
      buffer += decoder.decode(value, { stream: !done })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''
      if (done && buffer) lines.push(buffer)
      for (const line of lines) {
        if (!line.startsWith('data:')) continue
        const content = line.slice(5).trim()
        if (!content || content === '[DONE]') continue
        const event = JSON.parse(content) as ChatEvent
        if (event.event === 'error') throw new Error(event.message || '生成中断，请重试。')
        receive(event)
      }
      if (done) break
    }
  } finally { reader.releaseLock() }
}
