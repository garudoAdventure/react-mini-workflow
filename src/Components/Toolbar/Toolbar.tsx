import { useWorkflowActions } from '../../hooks/useWorkflow';
import Menu from '../Menu/Menu';
import './Toolbar.scss';
import { memo, useState } from 'react';

type ToolBarProps = {
  nodeCount: number;
  onExport: () => void;
  onImport: (file: File) => void;
}

function Toolbar({ nodeCount, onExport, onImport } : ToolBarProps) {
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

        <button onClick={onExport}>
          Export JSON
        </button>

        <input
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              onImport(file);
            }
            e.target.value = '';
          }}
        />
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