import { useEffect, useMemo, type CSSProperties } from 'react';
import './Canvas.scss';
import { Background, BackgroundVariant, Controls, MarkerType, MiniMap, ReactFlow, useEdgesState, useNodesState, type Connection, type Edge, type NodeTypes } from '@xyflow/react';
import '@xyflow/react/dist/style.css'
import { useWorkflowActions, useWorkflowData } from '../../hooks/useWorkflow';
import FlowNode, { type FlowNodeType } from './FlowNode';
import { getMethodColor } from './methodTheme';

const nodeTypes: NodeTypes = { workflow: FlowNode };

type CanvasProps = {
  selectedNodeId: string | null;
  onNodeSelect: (id: string | null) => void;
}

function Canvas({selectedNodeId, onNodeSelect}: CanvasProps) {
  const workflow = useWorkflowData();
  const { updateNode, addEdge, deleteEdge } = useWorkflowActions();

  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNodeType>([]);

  const initNodes = useMemo<FlowNodeType[]>(() => {
    return workflow.nodeIds.map(id => {
      const node = workflow.nodesById[id];
      return {
        id: node.id,
        type: 'workflow',
        position: node.position,
        data: {
          label: node.name,
          method: node.method,
        },
      }
    });
  }, [workflow.nodesById, workflow.nodeIds]);

  useEffect(() => {
    setNodes(initNodes);
  }, [initNodes, setNodes]);

  const displayNodes = useMemo(() => {
    return nodes.map(node => ({
      ...node,
      selected: node.id === selectedNodeId
    }));
  }, [nodes, selectedNodeId]);

  const initEdges = useMemo<Edge[]>(() => {
    return workflow.edges.map(edge => {
      const color = getMethodColor(workflow.nodesById[edge.source]?.method);

      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        className: 'flow-edge',
        style: { stroke: color, '--edge-color': color } as CSSProperties,
        markerEnd: { type: MarkerType.ArrowClosed, color, width: 16, height: 16 },
      };
    });
  }, [workflow.edges, workflow.nodesById]);

  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  useEffect(() => {
    setEdges(initEdges);
  }, [initEdges, setEdges]);

  const handleNodeDragStop = (_e: MouseEvent | TouchEvent, node: FlowNodeType) => {
    updateNode(node.id, { position: node.position });
  };

  const handleConnect = (connection: Connection) => {
    if (!connection.source || !connection.target) {
      return;
    }
    addEdge(connection.source, connection.target);
  }

  return (
    <section className="workflow-canvas">
      <ReactFlow
        nodes={displayNodes}
        edges={edges}
        nodeTypes={nodeTypes}
        forceColorMode="dark"
        deleteKeyCode={['Backspace', 'Delete']}
        onNodesChange={onNodesChange}
        onNodeDragStop={handleNodeDragStop}
        onNodeClick={(_e, node) => onNodeSelect(node.id)}
        onPaneClick={() => onNodeSelect(null)}
        onConnect={handleConnect}
        onEdgesChange={onEdgesChange}
        onEdgesDelete={(deleteEdges) => {
          deleteEdges.forEach(edge => {
            deleteEdge(edge.id);
          });
        }}
        fitView
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1.4} color="#3a3a42" />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          nodeColor={(node) => getMethodColor((node as FlowNodeType).data?.method)}
          nodeBorderRadius={6}
          maskColor="rgba(10, 10, 12, 0.65)"
        />
      </ReactFlow>
    </section>
  )
}

export default Canvas;