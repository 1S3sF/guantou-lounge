import type { Metadata } from 'next'
import './lounge.css'
import './atmosphere.css'
import BackgroundMusic from './background-music'
export const metadata: Metadata = {
  metadataBase: new URL('https://guantou-lounge.vercel.app'),
  title: '罐头小馆 · 随时聊两句',
  applicationName: '罐头小馆',
  description: '三个有趣的 AI 聊天搭子，陪你闲聊、拆解任务和探索脑洞。雨夜窗景、角色互动与轻柔钢琴，为你留一盏灯。',
  icons: { icon: '/guantou-icon.ico' },
  openGraph: {
    title: '罐头小馆 · 随时聊两句',
    description: '罐头、存档点、歪侦探，三个聊天搭子，一间有雨夜窗景和钢琴音乐的小馆。',
    url: 'https://guantou-lounge.vercel.app',
    siteName: '罐头小馆',
    locale: 'zh_CN',
    type: 'website',
    images: [{ url: '/video/rain-window.jpg', width: 1280, height: 720, alt: '罐头小馆的暖灯雨夜窗景' }],
  },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body>{children}<BackgroundMusic/></body></html>
}
