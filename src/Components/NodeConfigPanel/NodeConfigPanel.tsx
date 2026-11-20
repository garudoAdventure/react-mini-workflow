import './NodeConfigPanel.scss';
import { useApiRequest } from '../../hooks/useApiRequest';
import type { HttpMethod, WorkflowNode, WorkflowNodeUpdates } from '../../types/workflow';
import { useEffect } from 'react';

type NodeConfigPanelProps = {
  selectedNode: WorkflowNode | null;
  onNodeUpdate: (updates: WorkflowNodeUpdates) => void;
}

function NodeConfigPanel({ selectedNode, onNodeUpdate }: NodeConfigPanelProps) {
  const { data, loading, error, execute, cancel, reset } = useApiRequest();
  const handleRequest = () => {
    if (!selectedNode) return;

    execute({
      url: selectedNode.config.url,
      method: selectedNode.method,
      contentType: selectedNode.config.headers.contentType,
      authorization: selectedNode.config.headers.authorization
    });
  }

  useEffect(() => {
    reset();
  }, [selectedNode?.id, reset]);

  if (!selectedNode) {
    return (
      <aside className="node-config-panel">
        <p>Please select a node.</p>
      </aside>
    );
  }
  
  return(
    <section className="node-config-panel">
      <h2>Node Configutation</h2>

      <div className="form-group">
        <label>Node Name</label>
        <input
          type="text"
          value={ selectedNode.name }
          onChange={ (e) => onNodeUpdate({name: e.target.value}) }
        />
      </div>

      <div className="form-group">
        <label>Description</label>
          <textarea
            value={ selectedNode.description }
            onChange={ (e) => onNodeUpdate({description: e.target.value}) }
          />
      </div>

      <div className="form-group">
        <label>Method</label>
          <select
            value={ selectedNode.method }
            onChange={ (e) => onNodeUpdate({method: e.target.value as HttpMethod}) }
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>
      </div>
      
      <div className="form-group">
        <label>URL</label>
        <input
          type="text"
          value={selectedNode.config.url}
          onChange={(e) => {onNodeUpdate({
            config: {
              url: e.target.value
            }
          })}}
          placeholder="https://api.example.com"
        />
      </div>
      
      <div className="form-group">
        <label>Content Type</label>
        <select
          value={selectedNode.config.headers.contentType}
          onChange={(e) => onNodeUpdate({
            config: {
              headers: {
                contentType: e.target.value
              }
            }
          })}
        >
          <option value="application/json">application/json</option>
          <option value="application/xml">application/xml</option>
          <option value="text/plain">text/plain</option>
        </select>
      </div>
      
      <div className="form-group">
        <label>Authorization</label>
        <input
          type="text"
          value={selectedNode.config.headers.authorization}
          onChange={(e) => {onNodeUpdate({
            config: {
              headers: {
                authorization: e.target.value
              }
            }
          })}}
          placeholder="Bearer token"
        />
      </div>
      
      <div className="request-actions">
        <button
          onClick={handleRequest}
          disabled={loading || !selectedNode?.config.url}
        >
          {loading ? 'Sending...' : 'Test Request'}
        </button>

        <button onClick={cancel} disabled={!loading}>
          Cancel Request
        </button>

        <button onClick={reset}>
          Reset
        </button>
      </div>
      
      <div className="api-response">
        <p>Loading: { loading ? 'Yes' : 'No' }</p>
        <p>Error: { error ?? 'None' }</p>
        <pre>{data !== null
          ? JSON.stringify(data, null, 2)
          : 'No response yet.'}</pre>
      </div>
    </section>
  );
}

export default NodeConfigPanel;