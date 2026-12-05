import { NextRequest } from 'next/server'
import { sendChatMessage } from '@/adapters/dify-chat'
export const runtime = 'nodejs'
export const maxDuration = 120
export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin')
  if (origin && new URL(origin).host !== request.headers.get('host'))
    return Response.json({ error: '请求来源不匹配' }, { status: 403 })
  try {
    const payload: unknown = await request.json()
    return await sendChatMessage(payload)
  } catch (error) {
    console.error('Dify chat request failed', error instanceof Error ? error.name : 'UnknownError')
    return Response.json({ error: '暂时没连上小馆，请稍后再试。' }, { status: 502 })
  }
}
