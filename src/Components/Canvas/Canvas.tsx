import { useEffect, useMemo } from 'react';
import './Canvas.scss';
import { Background, Controls, MiniMap, ReactFlow, useEdgesState, useNodesState, type Connection, type Edge, type Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css'
import { useWorkflowActions, useWorkflowData } from '../../hooks/useWorkflow';

type FlowNodeData = {
  label: string;
}

type CanvasProps = {
  selectedNodeId: string | null;
  onNodeSelect: (id: string | null) => void;
}

function Canvas({selectedNodeId, onNodeSelect}: CanvasProps) {
  const workflow = useWorkflowData();
  const { updateNode, addEdge, deleteEdge } = useWorkflowActions();

  const [nodes, setNodes, onNodesChange] = useNodesState<Node<FlowNodeData>>([]);

  const initNodes = useMemo<Node<FlowNodeData>[]>(() => {
    return workflow.nodeIds.map(id => {
      const node = workflow.nodesById[id];
      return {
        id: node.id,
        type: 'default',
        position: node.position,
        data: {
          label: node.name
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
    return workflow.edges.map(edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target
    }));
  }, [workflow.edges]);

  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  useEffect(() => {
    setEdges(initEdges);
  }, [initEdges, setEdges]);

  const handleNodeDragStop = (_e: MouseEvent | TouchEvent, node: Node<FlowNodeData>) => {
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
        <Background></Background>
        <Controls></Controls>
        <MiniMap></MiniMap>
      </ReactFlow>
    </section>
  )
}

export default Canvas;