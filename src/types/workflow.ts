export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export type WorkflowNode = {
  id: string;
  name: string;
  description: string;
  method: HttpMethod;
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
  config?: {
    url?: string;
    headers?: {
      contentType?: string;
      authorization?: string;
    };
  }
};