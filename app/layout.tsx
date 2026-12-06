import type { Metadata } from 'next'
import './lounge.css'
import './atmosphere.css'
import BackgroundMusic from './background-music'
export const metadata: Metadata = { title: '罐头小馆 · 随时聊两句', description: '一间为你留灯的深夜杂货铺' }
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body>{children}<BackgroundMusic/></body></html>
}
