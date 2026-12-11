import { fireEvent, screen } from "@testing-library/react";
import NodeConfigPanel from "./NodeConfigPanel";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useWorkflowData } from "../../hooks/useWorkflow";
import { useApiRequest } from "../../hooks/useApiRequest";
import { useState } from "react";
import { renderWithStore } from "../../test/renderWithStore";

vi.mock('../../hooks/useApiRequest', () => ({
  useApiRequest: vi.fn()
}));

function PanelWithInitNode() {
  const workflow = useWorkflowData();
  const node = workflow.nodesById['1'];

  return <NodeConfigPanel selectedNode={node} />
}

function PanelWithApiNode() {
  const workflow = useWorkflowData();
  const node = workflow.nodesById['2'];

  return <NodeConfigPanel selectedNode={node} />
}

function SwitchablePanel() {
  const workflow = useWorkflowData();
  const [selectedId, setSelectedId] = useState('2');

  return(
    <>
      <button onClick={() => setSelectedId('1')}>
        Select Start
      </button>

      <NodeConfigPanel 
        selectedNode={workflow.nodesById[selectedId]}
      />
    </>
  );
}

function WorkflowStateViewer() {
  const workflow = useWorkflowData();

  return(
    <>
      <div data-testid="node-name">
        {workflow.nodesById['1'].name}
      </div>

      <div data-testid="node-method">
        {workflow.nodesById['1'].method}
      </div>

      <div data-testid="node-url">
        {workflow.nodesById['1'].config.url}
      </div>

      <div data-testid="node-content-type">
        {workflow.nodesById['1'].config.headers.contentType}
      </div>

      <div data-testid="node-authorization">
        {workflow.nodesById['1'].config.headers.authorization}
      </div>
    </>
  );
}

function renderPanel() {
  return renderWithStore(
    <NodeConfigPanel
      selectedNode={null}
    />
  );
}

describe('NodeConfigPanel', () => {
  const mockExcute = vi.fn();
  const mockCancel = vi.fn();
  const mockReset = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useApiRequest).mockReturnValue({
      data: null,
      loading: false,
      error: null,
      execute: mockExcute,
      cancel: mockCancel,
      reset: mockReset
    });
  });

  it('should display message when no node is selected', () => {
    renderPanel();

    expect(screen.getByText('Please select a node.')).toBeInTheDocument();
  });

  it('should display selected node information', () => {
    renderWithStore(<PanelWithInitNode />);

    expect(screen.getByText('Node Configuration')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Start')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Workflow entry point')).toBeInTheDocument();
    expect(screen.getAllByRole('combobox')[0]).toHaveValue('GET');
  });

  it('should update node name when input changes', () => {
    renderWithStore(
      <>
        <PanelWithInitNode />
        <WorkflowStateViewer />
      </>
    );

    const nameInput = screen.getByDisplayValue('Start');

    fireEvent.change(nameInput, { target: { value: 'New Start Node' } });

    expect(screen.getByTestId('node-name')).toHaveTextContent('New Start Node');
  });

  it('should update HTTP method when select changes', () => {
    renderWithStore(
      <>
        <PanelWithInitNode />
        <WorkflowStateViewer />
      </>
    );

    const methodSelect = screen.getAllByRole('combobox')[0];

    fireEvent.change(methodSelect, { target: { value: 'POST' } });

    expect(methodSelect).toHaveValue('POST');
    expect(screen.getByTestId('node-method')).toHaveTextContent('POST');
  });

  it('should update URL method when input changes', () => {
    renderWithStore(
      <>
        <PanelWithInitNode />
        <WorkflowStateViewer />
      </>
    );

    const urlInput = screen.getByPlaceholderText('https://api.example.com');

    fireEvent.change(urlInput, { target: { value: 'https://api.example.com/users' } });

    expect(screen.getByTestId('node-url')).toHaveTextContent('https://api.example.com/users');
  });

  it('should update Content type without losing Authorization', () => {
    renderWithStore(
      <>
        <PanelWithInitNode />
        <WorkflowStateViewer />
      </>
    );

    const contentTypeSelect = screen.getAllByRole('combobox')[1];

    fireEvent.change(contentTypeSelect, { target: { value: 'application/xml' } });

    expect(screen.getByTestId('node-content-type')).toHaveTextContent('application/xml');
    expect(screen.getByTestId('node-authorization')).toHaveTextContent('');
  });

  it('should call excute with selected node configuration', () => {
    renderWithStore(<PanelWithApiNode />);

    fireEvent.click(screen.getByRole('button', { name: 'Test Request' }));

    expect(mockExcute).toHaveBeenCalledWith({
      url: 'https://api.example.com/users',
      method: 'GET',
      contentType: 'application/json',
      authorization: 'Bearer token',
    });
  });

  it('should display loading state while request is running', () => {
    vi.mocked(useApiRequest).mockReturnValue({
      data: null,
      loading: true,
      error: null,
      execute: mockExcute,
      cancel: mockCancel,
      reset: mockReset
    });
    
    renderWithStore(<PanelWithApiNode />);

    const requestButton = screen.getByRole('button', { name: 'Sending...' });

    expect(requestButton).toBeDisabled();
    expect(screen.getByText('Loading: Yes')).toBeInTheDocument();
  });

  it('should display error message when request fails', () => {
    vi.mocked(useApiRequest).mockReturnValue({
      data: null,
      loading: false,
      error: 'Network Error',
      execute: mockExcute,
      cancel: mockCancel,
      reset: mockReset
    });

    renderWithStore(<PanelWithApiNode />);

    expect(screen.getByText('Error: Network Error')).toBeInTheDocument();
  });

  it('should display API response data', () => {
    vi.mocked(useApiRequest).mockReturnValue({
      data: {
        id: 1,
        name: 'Test'
      },
      loading: false,
      error: null,
      execute: mockExcute,
      cancel: mockCancel,
      reset: mockReset
    });

    renderWithStore(<PanelWithApiNode />);

    expect(screen.getByText(/"id": 1/)).toBeInTheDocument();
    expect(screen.getByText(/"name": "Test"/)).toBeInTheDocument();
  });

  it('should call cancel when Cancel Request is clicked', () => {
    vi.mocked(useApiRequest).mockReturnValue({
      data: null,
      loading: true,
      error: null,
      execute: mockExcute,
      cancel: mockCancel,
      reset: mockReset
    });

    renderWithStore(<PanelWithApiNode />);

    fireEvent.click(screen.getByRole('button', {name: 'Cancel Request'}));

    expect(mockCancel).toHaveBeenCalledTimes(1);
  });

  it('should call reset when Reset button is clicked', () => {
    renderWithStore(<PanelWithApiNode />);

    mockReset.mockClear();

    fireEvent.click(screen.getByRole('button', {name: 'Reset'}));

    expect(mockReset).toHaveBeenCalledTimes(1);
  });

  it('should reset API state when selected node changes', () => {
    renderWithStore(<SwitchablePanel />);

    mockReset.mockClear();

    fireEvent.click(screen.getByRole('button', { name: 'Select Start' }));

    expect(mockReset).toHaveBeenCalledTimes(1);
  });
});