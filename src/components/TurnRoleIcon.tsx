import { Shield, TriangleAlert, Loader, Bot, MessageCircle } from 'lucide-react'
import type { TurnNodeData } from '../types'

export function TurnRoleIcon({ data }: { data: TurnNodeData }) {
  if (data.systemPromptOverride) return <Shield size={16} className="shrink-0 text-amber-400" />
  if (data.status === 'error') return <TriangleAlert size={16} className="shrink-0 text-red-400" />
  if (data.status === 'streaming')
    return <Loader size={16} className="shrink-0 animate-spin text-cyan-400" />
  if (data.parentId === null) return <Bot size={16} className="shrink-0 text-indigo-300" />
  return <MessageCircle size={16} className="shrink-0 text-indigo-400" />
}
