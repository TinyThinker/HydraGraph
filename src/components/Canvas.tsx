import { ReactFlow, Background, BackgroundVariant, Controls, MiniMap } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { TurnNodeComponent } from './TurnNode'
import { useCanvasGraph } from './useCanvasGraph'
import { CanvasFitter } from './CanvasFitter'
import { CanvasSearchFocus } from './CanvasSearchFocus'
import { CanvasSelectionSync } from './CanvasSelectionSync'
import { CanvasViewport } from './CanvasViewport'

const nodeTypes = { turnNode: TurnNodeComponent }

export function Canvas() {
  const { localNodes, edges, onNodesChange } = useCanvasGraph()

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={localNodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        nodesDraggable={false}
        panOnDrag
        panOnScroll
        panOnScrollSpeed={0.5}
        zoomOnScroll
        zoomOnPinch
        zoomOnDoubleClick
        minZoom={0.2}
        maxZoom={2}
        deleteKeyCode={null}
        disableKeyboardA11y
        className="bg-[#090a0c]"
      >
        <Background variant={BackgroundVariant.Dots} color="#22252e" gap={24} size={1.5} />
        <Controls className="!rounded-lg overflow-hidden !border !border-[#22252e] [&>button]:!bg-[#16181d] [&>button]:!border-[#22252e] [&>button]:!text-slate-300 [&>button:hover]:!bg-[#22252e]" />
        <MiniMap
          nodeColor="#22252e"
          maskColor="rgba(9, 10, 12, 0.7)"
          className="!bg-[#101114] !border !border-[#22252e] !rounded-lg"
        />
        <CanvasFitter />
        <CanvasSearchFocus />
        <CanvasSelectionSync />
        <CanvasViewport />
      </ReactFlow>
    </div>
  )
}
