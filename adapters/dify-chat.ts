import 'server-only'
type ChatRequest = { query: string; user: string; conversation_id?: string }
function isChatRequest(value: unknown): value is ChatRequest {
  if (!value || typeof value !== 'object') return false
  const request = value as Record<string, unknown>
  return typeof request.query === 'string' && !!request.query.trim()
    && request.query.length <= 12000 && typeof request.user === 'string'
    && /^[a-zA-Z0-9-]{1,100}$/.test(request.user)
    && (request.conversation_id === undefined || typeof request.conversation_id === 'string')
}
export async function sendChatMessage(payload: unknown): Promise<Response> {
  if (!isChatRequest(payload)) return Response.json({ error: '消息格式不正确' }, { status: 400 })
  const response = await fetch(`${process.env.DIFY_API_URL}/chat-messages`, {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.DIFY_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: payload.query, user: payload.user, conversation_id: payload.conversation_id, inputs: {}, response_mode: 'streaming', auto_generate_name: false }),
    signal: AbortSignal.timeout(120000),
  })
  if (!response.ok) {
    console.error('Dify upstream status', response.status)
    return Response.json({ error: response.status === 401 ? '后台密钥无效，请检查 Dify 配置。' : `小馆暂时无法回复（${response.status}），请稍后再试。` }, { status: 502 })
  }
  return new Response(response.body, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store' } })
}
