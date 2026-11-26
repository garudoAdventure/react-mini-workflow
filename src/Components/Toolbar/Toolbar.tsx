import { useWorkflowActions } from '../../hooks/useWorkflow';
import Menu from '../Menu/Menu';
import './Toolbar.scss';
import { memo, useState } from 'react';

type ToolBarProps = {
  nodeCount: number;
}

function Toolbar({ nodeCount } : ToolBarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { undo, redo, canUndo, canRedo } = useWorkflowActions();

  return (
    <header className="toolbar">
      <h2>Untitled Workflow</h2>

      <span>Nodes: {nodeCount}</span>

      <div className="history-actions">
        <button
          type="button"
          onClick={undo}
          disabled={!canUndo}
        >
          Undo
        </button>

        <button
          type="button"
          onClick={redo}
          disabled={!canRedo}
        >
          Redo
        </button>
      </div>

      <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
        { isMenuOpen ? 'closeMenu' : 'OpenMenu' }
      </button>

      <div style={{ display: isMenuOpen ? 'block' : 'none' }}>
        <Menu/>
      </div>
    </header>
  )
}

export default memo(Toolbar);