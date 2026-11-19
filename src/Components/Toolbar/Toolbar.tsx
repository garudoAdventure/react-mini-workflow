import Menu from '../Menu/Menu';
import './Toolbar.scss';
import { memo, useState } from 'react';

type ToolBarProps = {
  nodeCount: number;
}

function Toolbar({ nodeCount } : ToolBarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="toolbar">
      <h2>Untitled Workflow</h2>

      <span>Nodes: {nodeCount}</span>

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