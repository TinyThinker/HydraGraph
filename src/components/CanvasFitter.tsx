import { useEffect } from 'react'
import { useReactFlow } from '@xyflow/react'
import { useTreeStore } from '../store/useTreeStore'
import { FIT_VIEW_PADDING } from '../lib/viewportCenter'

export function CanvasFitter() {
  const nonce = useTreeStore((s) => s.fitViewNonce)
  const { fitView } = useReactFlow()

  useEffect(() => {
    if (nonce > 0) {
      fitView({ padding: FIT_VIEW_PADDING, duration: 400 })
    }
  }, [nonce, fitView])

  return null
}
