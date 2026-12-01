import { describe, expect, it } from "vitest";
import { parseWorkflow } from "./workflowFile";

const validNode = {
  id: '1',
  name: 'Start',
  description: 'Workflow entry point',
  method: 'GET',
  position: { x: 100, y: 100 },
  config: {
    url: '',
    headers: {
      contentType: '',
      authorization: '',
    },
  },
};

function createWorkflow(edges: unknown[]) {
  return {
    nodesById: {
      '1': validNode,
      '2': {
        ...validNode,
        id: '2',
        name: 'API Request',
      },
    },
    nodeIds: ['1', '2'],
    edges,
  };
}

describe('parseWorkflow', () => {
  it('should parse valid workflow JSON', () => {
    const json = JSON.stringify(
      createWorkflow([
        {
          id: 'edge-1',
          source: '1',
          target: '2',
        },
      ])
    );

    const result = parseWorkflow(json);

    expect(result.nodesById).toHaveProperty('1');
    expect(result.nodesById).toHaveProperty('2');
    expect(result.nodeIds).toEqual(['1', '2']);
    expect(result.edges).toHaveLength(1);
    expect(result.edges[0].id).toBe('edge-1');
  });

  it('should throw error when JSON format is invalid', () => {
    const json = JSON.stringify({
      invalid: true
    });
    expect(() => parseWorkflow(json)).toThrow();
  });


  it('should reject edge with missing required fields', () => {
    const json = JSON.stringify(
      createWorkflow([
        {
          id: 'edge-1',
          source: '1',
        },
      ])
    );

    expect(() => parseWorkflow(json)).toThrow('Invalid workflow edge');
  });

  it('should reject edge with non-existing source node', () => {
    const json = JSON.stringify(
      createWorkflow([
        {
          id: 'edge-1',
          source: '999',
          target: '2',
        },
      ])
    );

    expect(() => parseWorkflow(json)).toThrow('Invalid workflow edge');
  });

  it('should reject edge with non-existing target node', () => {
    const json = JSON.stringify(
      createWorkflow([
        {
          id: 'edge-1',
          source: '1',
          target: '999',
        },
      ])
    );

    expect(() => parseWorkflow(json)).toThrow('Invalid workflow edge');
  });

  it('should reject duplicate edge IDs', () => {
    const json = JSON.stringify(
      createWorkflow([
        {
          id: 'edge-1',
          source: '1',
          target: '2',
        },
        {
          id: 'edge-1',
          source: '2',
          target: '1',
        },
      ])
    );

    expect(() => parseWorkflow(json)).toThrow(
      'Duplicate workflow edge IDs'
    );
  });

    it('should reject edge with empty ID', () => {
    const json = JSON.stringify(
      createWorkflow([
        {
          id: '',
          source: '1',
          target: '2',
        },
      ])
    );

    expect(() => parseWorkflow(json)).toThrow('Invalid workflow edge');
  });

});