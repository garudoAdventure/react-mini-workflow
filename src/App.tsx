import './App.css'
import Canvas from './Components/Canvas/Canvas';
import Sidebar from './Components/Sidebar/Sidebar';
import Toolbar from './Components/Toolbar/Toolbar';
import NodeConfigPanel from './Components/NodeConfigPanel/NodeConfigPanel';
import { useCallback, useEffect, useState } from 'react';
import { useWorkflowActions, useWorkflowData } from './hooks/useWorkflow';

function App() {
  const workflow = useWorkflowData();
  const { deleteNode, undo, redo } = useWorkflowActions();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const handleNodeDelete = useCallback((id: string) => {
    deleteNode(id);

    if (selectedNodeId === id) {
      setSelectedNodeId(null);
    }
  }, [deleteNode, selectedNodeId]);
  
  const selectedNode = selectedNodeId ? workflow.nodesById[selectedNodeId] ?? null : null;
  const handleNodeSelect = useCallback((id: string | null) => {
    setSelectedNodeId(id);
  }, []);

  const nodeCount = workflow.nodeIds.length;

  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
      ) {
        return;
      }

      const isMac = navigator.platform.toUpperCase().includes('MAC');
      const modifierKey = isMac ? event.metaKey : event.ctrlKey;

      if (!modifierKey || event.key.toLowerCase() !== 'z') {
        if (modifierKey && event.key.toLowerCase() === 'y') {
          event.preventDefault();
          redo();
        }
        return;
      }

      event.preventDefault();

      if (event.shiftKey) {
        redo();
      } else {
        undo();
      }
    }

    window.addEventListener('keydown', handleKeydown);

    return () => {
      window.removeEventListener('keydown', handleKeydown);
    }

  }, [undo, redo]);

  return (
    <div className='app'>
      <Sidebar
        selectedNode = { selectedNode }
        onNodeSelect = { handleNodeSelect }
        onNodeDelete={ handleNodeDelete }
      />
      <main className="main">
        <Toolbar nodeCount={nodeCount} />
        <div className="main-content">
          <Canvas
            selectedNodeId={selectedNodeId}
            onNodeSelect={handleNodeSelect}
          />
          <NodeConfigPanel
            selectedNode = { selectedNode }
          />
        </div>
      </main>
    </div>
  );
}

export default App
