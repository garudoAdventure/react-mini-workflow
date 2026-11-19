import './NodeItem.scss';
import { memo } from 'react';

interface NodeItemProps {
  id: string;
  name: string;
  isSelected: boolean;
  onSelect: (name: string) => void;
}

function NodeItem({ id, name, isSelected, onSelect }: NodeItemProps) {
  return (
    <button
      className = { `node-item ${isSelected ? 'selected' : ''}` }
      onClick = { () => onSelect(id) }
    >
      { name }
    </button>
  );
}

export default memo(NodeItem);