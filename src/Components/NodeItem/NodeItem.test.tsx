import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import NodeItem from "./NodeItem";

describe('NodeItem', () => {
  it('should display node name', () => {
    render(
      <NodeItem
        id="1"
        name="Start"
        isSelected={false}
        onSelect={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
  });

  it('should call onSelect with node id when clicked', () => {
    const onSelect = vi.fn();
    
    render(
      <NodeItem
        id="123"
        name="API Request"
        isSelected={false}
        onSelect={onSelect}
      />
    );

    fireEvent.click(screen.getByRole('button', {name: 'API Request'}));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('123');
  });

  it('should apply selected class when isSelected is true', () => { 
    render(
      <NodeItem
        id="1"
        name="Start"
        isSelected={true}
        onSelect={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: 'Start' })).toHaveClass('node-item', 'selected');
  });

  it('should not apply selected class when isSelected is false', () => { 
    render(
      <NodeItem
        id="1"
        name="Start"
        isSelected={false}
        onSelect={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: 'Start' })).not.toHaveClass('selected');
  });

});