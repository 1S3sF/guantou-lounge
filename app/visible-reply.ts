export function getVisibleReply(reply: string): string {
  const visible = reply.replace(/<think\b[^>]*>[\s\S]*?(?:<\/think>|$)/gi, '')
  const tagStart = visible.lastIndexOf('<')
  if (tagStart >= 0 && '<think>'.startsWith(visible.slice(tagStart).toLowerCase()))
    return visible.slice(0, tagStart).trimStart()
  return visible.trimStart()
}
