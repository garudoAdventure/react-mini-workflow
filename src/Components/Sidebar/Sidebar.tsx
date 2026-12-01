import './Sidebar.scss';
import NodeItem from '../NodeItem/NodeItem';
import type { WorkflowNode } from '../../types/workflow';
import { useWorkflowData, useWorkflowActions } from '../../hooks/useWorkflow';

interface SidebarProps {
  selectedNode: WorkflowNode | null;
  onNodeSelect: (id: string) => void;
  onNodeDelete: (id: string) => void;
}

function Sidebar({selectedNode, onNodeSelect, onNodeDelete } : SidebarProps) {  
  const workflow = useWorkflowData();
  const { addNode } = useWorkflowActions();
  
  return (
    <aside className="sidebar">
      <h2>Workflow Editor</h2>
      <div className="node-list">
        <h3>Nodes</h3>

        { workflow.nodeIds.map((id) => {
          const node = workflow.nodesById[id];
          
          return (
            <div className="node-item-wrapper" key={ node.id }>
              <NodeItem 
                id={node.id}
                name={ node.name }
                isSelected={ selectedNode?.id === node.id }
                onSelect={ onNodeSelect }
              />
              <button
                type="button"
                className="delete-button"
                aria-label={`Delete ${node.name}`}
                onClick={() => onNodeDelete(node.id)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v5" />
                  <path d="M14 11v5" />
                </svg>
              </button>
            </div>
          )
        }) }
        <button onClick={addNode}>
          + Add Node
        </button>

        {selectedNode && (
          <div className="selected-node-info">
            <h3>Selected Node</h3>
            <p>{selectedNode.name}</p>
          </div>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;