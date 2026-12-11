import { beforeEach, describe, expect, it, vi } from "vitest";
import Sidebar from "./Sidebar";
import { fireEvent, screen } from "@testing-library/react";
import { renderWithStore } from "../../test/renderWithStore";

function renderSidebar() {
  const onNodeSelect = vi.fn();
  const onNodeDelete = vi.fn();

  const view = renderWithStore(
    <Sidebar
      selectedNode={null}
      onNodeSelect={onNodeSelect}
      onNodeDelete={onNodeDelete}
    />
  );

  return {
    ...view,
    onNodeSelect,
    onNodeDelete
  };
}

describe('Sidebar', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should display all worlflow nodes', () => {
    renderSidebar();

    expect(screen.getByText('Start')).toBeInTheDocument();
    expect(screen.getByText('API Request')).toBeInTheDocument();
    expect(screen.getByText('Condition')).toBeInTheDocument();
    expect(screen.getByText('Notification')).toBeInTheDocument();
  });

  it('should call onNodeSelect when clicking a node', () => {
    const { onNodeSelect } = renderSidebar();

    fireEvent.click(screen.getByText('Start'));

    expect(onNodeSelect).toHaveBeenCalledTimes(1);
    expect(onNodeSelect).toHaveBeenCalledWith('1');
  });

  it('should call onNodeDelete when clicking delete button', () => {
    const { onNodeDelete } = renderSidebar();

    fireEvent.click(screen.getByRole('button', {name: 'Delete Start'}));

    expect(onNodeDelete).toHaveBeenCalledTimes(1);
    expect(onNodeDelete).toHaveBeenCalledWith('1');
  });

  it('should add a new node when clicking Add Node', () => {
    renderSidebar();

    fireEvent.click(screen.getByRole('button', {name: '+ Add Node'}));

    expect(screen.getByText('New Node')).toBeInTheDocument();
  });

  it('should display selected node information', () => {
    const selectedNode = {
      id: '1',
      name: 'Start',
      description: 'Workflow start node',
      method: 'GET' as const,
      position: { x: 100, y: 100 },
      config: {
        url: '',
        headers: {
          contentType: 'application/json',
          authorization: '',
        },
      },
    };
    
    renderWithStore(
      <Sidebar
        selectedNode={selectedNode}
        onNodeSelect={vi.fn()}
        onNodeDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Selected Node')).toBeInTheDocument();
    expect(screen.getAllByText('Start')).toHaveLength(2);
  });

});