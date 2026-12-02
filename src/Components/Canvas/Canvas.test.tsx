import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkflowProvider } from "../../contexts/WorkflowProvider";
import Canvas from "./Canvas";
import { fireEvent, render, screen } from "@testing-library/react";
import { useWorkflowActions, useWorkflowData } from "../../hooks/useWorkflow";
import { useEffect } from "react";

vi.mock('@xyflow/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@xyflow/react')>();

  return {
    ...actual,
    ReactFlow: ({nodes, edges, onNodeClick, onPaneClick, onConnect, onEdgesDelete, onNodeDragStop} : {
      nodes: { id: string, data: { label: string }}[],
      edges: { id: string }[],
      onNodeClick: (event: React.MouseEvent, node: { id: string }) => void,
      onPaneClick: () => void,
      onConnect: (connection: {source: string | null, target: string | null}) => void,
      onEdgesDelete: (edges: { id: string}[]) => void,
      onNodeDragStop: (event: MouseEvent, node: {id: string; position: {x: number; y: number}}) => void
    }) => (
      <div data-testid="teact-flow">
        {nodes.map(node => (
          <button
            key={node.id}
            onClick={(event) => onNodeClick(event, node)}
          >
            {node.data.label}
          </button>
        ))}

        {edges.map(edge => (
          <div key={edge.id}>Edge: {edge.id}</div>
        ))}

        <button onClick={onPaneClick}>
          Empty Canvas
        </button>

        <button onClick={() => onConnect({source: '1', target: '2'})}>
          Create Edge
        </button>

        <button onClick={() => onConnect({source: null, target: '2'})}>
          Create Invalid Edge
        </button>

        <button onClick={() => {onEdgesDelete(edges)}}>
          Delete Edge
        </button>

        <button onClick={() => {
          onNodeDragStop(new MouseEvent('mouseup'), {id: '1', position: {x: 500, y: 300}})
        }}>
          Drag Node
        </button>
      </div>
    ),
    Background: () => null,
    Controls: () => null,
    MiniMap: () => null,
  }
});

function AddTestEdge() {
  const { addEdge } = useWorkflowActions();
  
  useEffect(() => {
    addEdge('1', '2');
  }, [addEdge]);

  return null;
}

function WorkflowStateViewer() {
  const workflow = useWorkflowData();

  return(
    <div data-testid="node-position">
      {JSON.stringify(workflow.nodesById['1'].position)}
    </div>
  );
}

function renderCanvas() {
  const onNodeSelect = vi.fn();
  const view = render(
    <WorkflowProvider>
      <Canvas
        selectedNodeId={null}
        onNodeSelect={onNodeSelect}
      />
    </WorkflowProvider>
  );

  return {
    ...view,
    onNodeSelect
  };
}

describe('Canvas', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should render all workflow nodes', () => {
    renderCanvas();

    expect(screen.getByText('Start')).toBeInTheDocument();
    expect(screen.getByText('API Request')).toBeInTheDocument();
    expect(screen.getByText('Condition')).toBeInTheDocument();
  });

  it('shoudl call onNodeSelect when clicking a node', () => {
    const { onNodeSelect } = renderCanvas();

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    expect(onNodeSelect).toHaveBeenCalledTimes(1);
    expect(onNodeSelect).toHaveBeenCalledWith('1');
  });

  it('should call onNodeSelect with null when clicking empty canvas', () => {
    const { onNodeSelect } = renderCanvas();

    fireEvent.click(screen.getByRole('button', {name: 'Empty Canvas'}));

    expect(onNodeSelect).toHaveBeenCalledTimes(1);
    expect(onNodeSelect).toHaveBeenCalledWith(null);
  });

  it('should render all workflow edges', () => {
    render(
      <WorkflowProvider>
        <AddTestEdge/>
        <Canvas
          selectedNodeId={null}
          onNodeSelect={vi.fn()}
        />
      </WorkflowProvider>
    );

    expect(screen.getByText(/^Edge:/)).toBeInTheDocument();
  });

  it('should create an edge when connecting nodes', () => {
    renderCanvas();

    fireEvent.click(screen.getByRole('button', {name: 'Create Edge'}));

    expect(screen.getByText(/^Edge:/)).toBeInTheDocument();
  });

  it('should not create an edge when source is null', () => {
    renderCanvas();

    fireEvent.click(screen.getByRole('button', {name: 'Create Invalid Edge'}));

    expect(screen.queryByText(/^Edge:/)).not.toBeInTheDocument();
  });

  it('should delete an edge when onEdgesDelete is triggered', async () => {
    render(
      <WorkflowProvider>
        <AddTestEdge/>
        <Canvas
          selectedNodeId={null}
          onNodeSelect={vi.fn()}
        />
      </WorkflowProvider>
    );

    const edge = await screen.findByText(/^Edge:/);
    expect(edge).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: 'Delete Edge'}));

    expect(screen.queryByText(/^Edge:/)).not.toBeInTheDocument();
  });

  it('should update node postion after dragging', async () => {
    render(
      <WorkflowProvider>
        <Canvas
          selectedNodeId={null}
          onNodeSelect={vi.fn()}
        />
        <WorkflowStateViewer/>
      </WorkflowProvider>
    );

    fireEvent.click(screen.getByRole('button', {name: 'Drag Node'}));

    expect(screen.getByTestId('node-position')).toHaveTextContent('{"x":500,"y":300}')
  });
});