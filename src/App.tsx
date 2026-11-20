import './App.css'
import Canvas from './Components/Canvas/Canvas';
import Sidebar from './Components/Sidebar/Sidebar';
import Toolbar from './Components/Toolbar/Toolbar';
import NodeConfigPanel from './Components/NodeConfigPanel/NodeConfigPanel';
import { useCallback, useMemo, useState } from 'react';
import type { WorkflowNode, WorkflowNodeUpdates } from './types/workflow';

type WorkflowState = {
  nodesById: Record<string, WorkflowNode>;
  nodeIds: string[];
};

const initWorkFlow: WorkflowState = {
  nodesById: {
    '1': {
      id: '1',
      name: 'Start',
      description: 'Workflow entry point',
      method: 'GET',
      config: {
        url: '',
        headers: {
          contentType: 'application/json',
          authorization: '',
        },
      },
    },
    '2': {
      id: '2',
      name: 'API Request',
      description: 'Fetch user data',
      method: 'GET',
      config: {
        url: 'https://api.example.com/users',
        headers: {
          contentType: 'application/json',
          authorization: 'Bearer token',
        },
      },
    },
    '3': {
      id: '3',
      name: 'Condition',
      description: 'Check condition',
      method: 'GET',
      config: {
        url: 'https://api.example.com/users',
        headers: {
          contentType: 'application/json',
          authorization: 'Bearer token',
        },
      },
    },
    '4': {
      id: '4',
      name: 'Notification',
      description: 'Send notification',
      method: 'GET',
      config: {
        url: 'https://api.example.com/users',
        headers: {
          contentType: 'application/json',
          authorization: 'Bearer token',
        },
      },
    }
  },
  nodeIds: ['1', '2', '3', '4']
};

function App() {
  const [workflow, setWorkflow] = useState<WorkflowState>(initWorkFlow);
  const handleAddNode = () => {
    const newNode: WorkflowNode = {
      id: crypto.randomUUID(),
      name: 'New Node',
      description: '',
      method: 'GET',
      config: {
        url: 'https://api.example.com/users',
        headers: {
          contentType: 'application/json',
          authorization: 'Bearer token',
        },
      },
    };
    setWorkflow(prev => ({
      ...prev,
      nodesById: {
        ...prev.nodesById,
        [newNode.id]: newNode
      },
      nodeIds: [
        ...prev.nodeIds,
        newNode.id
      ]
    }))
  }

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const selectedNode = selectedNodeId ? workflow.nodesById[selectedNodeId] ?? null : null;
  const handleNodeSelect = useCallback((id: string) => {
    setSelectedNodeId(id);
  }, []);

  const handleNodeUpdate = (updates: WorkflowNodeUpdates) => {
    if (!selectedNodeId) return;

    setWorkflow(prev => {
      const node = prev.nodesById[selectedNodeId];
      if (!node) return prev;

      return {
        ...prev,
        nodesById: {
          ...prev.nodesById,
          [selectedNodeId]: {
            ...node,
            ...updates,

            config: !updates.config ? node.config : {
              ...node.config,
              ...updates.config,
              headers: !updates.config.headers ? node.config.headers : {
                ...node.config.headers,
                ...updates.config?.headers
              }
            }
          }
        },
      }
    });
  };

  const handleNodeDelete = (id: string) => {
    setWorkflow(prev => {
      const nodeById = { ...prev.nodesById };
      delete nodeById[id];

      return {
        ...prev,
        ...nodeById,
        nodeIds: prev.nodeIds.filter(nodeId => nodeId !== id)
      }
    });

    if (selectedNodeId === id) {
      setSelectedNodeId(null);
    }
  };

  const nodeCount = useMemo(() => {
    return workflow.nodeIds.length;
  }, [workflow]);

  return (
    <div className='app'>
      <Sidebar
        nodesById={workflow.nodesById}
        nodeIds={workflow.nodeIds}
        selectedNode = { selectedNode }
        onNodeSelect = { handleNodeSelect }
        onAddNode={ handleAddNode }
        onNodeDelete={ handleNodeDelete }
      />
      <main className="main">
        <Toolbar nodeCount={nodeCount} />
        <div className="main-content">
          <Canvas />
          <NodeConfigPanel
            selectedNode = { selectedNode }
            onNodeUpdate = { handleNodeUpdate }
          />
        </div>
      </main>
    </div>
  );
}

export default App
