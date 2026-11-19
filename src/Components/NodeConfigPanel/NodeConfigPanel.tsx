import { useEffect, useState } from 'react';
import './NodeConfigPanel.scss';

type WorkflowNode = {
  id: string;
  name: string;
  description: string;
  method: string;
  config: {
    url: string;
    headers: {
      contentType: string;
      authorization: string;
    };
  }
};

type WorkflowNodeUpdates = {
  name?: string;
  description?: string;
  method?: string;
  config?: {
    url?: string;
    headers?: {
      contentType?: string;
      authorization?: string;
    };
  }
};

type NodeConfigPanelProps = {
  selectedNode: WorkflowNode | null;
  onNodeUpdate: (updates: WorkflowNodeUpdates) => void;
}

function NodeConfigPanel({ selectedNode, onNodeUpdate }: NodeConfigPanelProps) {
  const [res, setRes] = useState<unknown>();
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<string | null>(null);

  const url = selectedNode?.config.url;
  const method = selectedNode?.method;
  const contentType = selectedNode?.config.headers.contentType;
  const authorization = selectedNode?.config.headers.authorization;

  useEffect(() => {
    if (!url || !method || contentType === undefined || authorization === undefined) {
      setRes(null);
      setLoading(false);
      setErr(null);
      return;
    }

    const controller = new AbortController();
    
    const fetchData = async() => {
      setLoading(true);
      setRes(null);
      setErr(null);

      try {
        const res = await fetch(url, {
          method,
          headers: {
            'Content-Type': contentType,
            Authorization: authorization
          },
          signal: controller.signal
        });

        if (!res.ok) {
          throw new Error(`HTTP Error: ${res.status}`);
        }

        const data = await res.json();
        setRes(data);

      } catch(err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        setErr(err instanceof Error ? err.message : 'Unknown error');

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      controller.abort();
    }

  }, [url, method, contentType, authorization]);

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
            onChange={ (e) => onNodeUpdate({method: e.target.value}) }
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
      <div className="api-response">
        <p>Loading: { loading ? 'Yes' : 'No' }</p>
        <p>Error: { err ?? 'None' }</p>
        <pre>{ JSON.stringify(res, null, 2) }</pre>
      </div>
    </section>
  );
}

export default NodeConfigPanel;