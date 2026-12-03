import { memo, type CSSProperties } from 'react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import type { HttpMethod } from '../../types/workflow';
import { getMethodColor } from './methodTheme';

export type FlowNodeData = {
  label: string;
  method: HttpMethod;
};

export type FlowNodeType = Node<FlowNodeData, 'workflow'>;

function FlowNode({ data, selected }: NodeProps<FlowNodeType>) {
  const style = { '--accent': getMethodColor(data.method) } as CSSProperties;

  return (
    <div className={`flow-node ${selected ? 'is-selected' : ''}`} style={style}>
      <div className="flow-node__card">
        <Handle type="target" position={Position.Left} />

        <svg
          className="flow-node__icon"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3a14 14 0 0 1 0 18" />
          <path d="M12 3a14 14 0 0 0 0 18" />
        </svg>

        <span className="flow-node__badge">{data.method}</span>

        <Handle type="source" position={Position.Right} />
      </div>

      <div className="flow-node__label">{data.label}</div>
      <div className="flow-node__sub">(HTTP Request)</div>
    </div>
  );
}

export default memo(FlowNode);
