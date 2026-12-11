export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export type Position = {
  x: number;
  y: number;
};

export type WorkflowEdge = {
  id: string;
  source: string;
  target: string;
};

export type WorkflowNode = {
  id: string;
  name: string;
  description: string;
  method: HttpMethod;
  position: Position;
  config: {
    url: string;
    headers: {
      contentType: string;
      authorization: string;
    };
  }
};

export type WorkflowNodeUpdates = {
  name?: string;
  description?: string;
  method?: HttpMethod;
  position?: Position;
  config?: {
    url?: string;
    headers?: {
      contentType?: string;
      authorization?: string;
    };
  }
};

export type WorkflowState = {
  nodesById: Record<string, WorkflowNode>;
  nodeIds: string[];
  edges: WorkflowEdge[];
};