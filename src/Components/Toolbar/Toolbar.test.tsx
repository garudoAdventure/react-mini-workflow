import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { WorkflowProvider } from "../../contexts/WorkflowProvider";
import Toolbar from "./Toolbar";
import { useWorkflowActions } from "../../hooks/useWorkflow";

function renderToolbar() {
  return render(
    <WorkflowProvider>
      <Toolbar 
        nodeCount={4}
        onExport={vi.fn()}
        onImport={vi.fn()}
      />
    </WorkflowProvider>
  )
}

function TestToolbar() {
  const { addNode } = useWorkflowActions();
  return (
    <>
      <button onClick={addNode}>Add Node</button>
      <Toolbar
        nodeCount={4}
        onExport={vi.fn()}
        onImport={vi.fn()}
      />
    </>
  );
}

describe('Toolbar', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should display the correct node count', () => {
    renderToolbar();
    expect(screen.getByText('Nodes: 4')).toBeInTheDocument();
  });

  it('should display the correct node count', () => {
    renderToolbar();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Redo' })).toBeDisabled();
  });

  it('should enable Undo after adding a node', () => {
    render(
      <WorkflowProvider>
        <TestToolbar/>
      </WorkflowProvider>
    );

    const undoButton = screen.getByRole('button', { name: 'Undo' });
    expect(undoButton).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Add Node' }));
    expect(undoButton).toBeEnabled();
  });

  it('should enable Redo after clicking Undo', () => {
    render(
      <WorkflowProvider>
        <TestToolbar/>
      </WorkflowProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Add Node' }));
    
    const undoButton = screen.getByRole('button', { name: 'Undo' });
    const redoButton = screen.getByRole('button', { name: 'Redo' });

    expect(undoButton).toBeEnabled();
    expect(redoButton).toBeDisabled();
    
    fireEvent.click(undoButton);
    expect(undoButton).toBeDisabled();
    expect(redoButton).toBeEnabled();

    fireEvent.click(redoButton);
    expect(undoButton).toBeEnabled();
    expect(redoButton).toBeDisabled();
  });

  it('should call onExport when clicking Export JSON', () => {
    const onExport = vi.fn();
    
    render(
      <WorkflowProvider>
        <Toolbar
          nodeCount={4}
          onExport={onExport}
          onImport={vi.fn()}
        />
      </WorkflowProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Export JSON' }));
    expect(onExport).toHaveBeenCalledTimes(1);
  });

  it('should call onImport when selecting a JSON file', () => {
    const onImport = vi.fn();
    
    render(
      <WorkflowProvider>
        <Toolbar
          nodeCount={4}
          onExport={vi.fn()}
          onImport={onImport}
        />
      </WorkflowProvider>
    );

    const file = new File(
      ['{"nodesById": {}, "nodeIds": [], "edges": []}'],
      'workflow.json', {type: 'application/json'}
    );

    const fileInput = document.querySelector('input[type="file"]')!;

    fireEvent.change(fileInput!, {
      target: {
        files: [file]
      }
    });

    expect(onImport).toHaveBeenCalledTimes(1);
    expect(onImport).toHaveBeenCalledWith(file);
  });

  it('should not call onImport when no file is selected', () => {
    const onImport = vi.fn();
    
    render(
      <WorkflowProvider>
        <Toolbar
          nodeCount={4}
          onExport={vi.fn()}
          onImport={onImport}
        />
      </WorkflowProvider>
    );

    const fileInput = screen.getByLabelText('Import JSON file');

    fireEvent.change(fileInput!, {
      target: {
        files: []
      }
    });

    expect(onImport).not.toHaveBeenCalled();
  });

  it('should toggle menu visibility', () => {
    renderToolbar();

    expect(screen.queryByRole('button', {name: 'closeMenu'})).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: 'OpenMenu'}));

    expect(screen.getByRole('button', {name: 'closeMenu'})).toBeInTheDocument();
    
    fireEvent.click(screen.getByRole('button', {name: 'closeMenu'}));

    expect(screen.getByRole('button', {name: 'OpenMenu'})).toBeInTheDocument();
  });

  it('should update aria-expanded when toggling menu', () => {
    renderToolbar();

    const menuButton = screen.getByRole('button', {name: 'OpenMenu'});

    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(menuButton);

    expect(screen.getByRole('button', {name: 'closeMenu'})).toHaveAttribute('aria-expanded', 'true')

  });

});