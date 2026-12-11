import { beforeEach, describe, expect, it } from "vitest";
import { initWorkFlow } from "./initialWorkflow";
import { loadWorkflow, saveWorkflow, STORAGE_KEY } from "./persistence";

describe('Persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should save workflow to localStorage',() =>  {
    saveWorkflow(initWorkFlow);

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved).toEqual(initWorkFlow);
  });

  it('should restore workflow from localStorage', () => {
    const savedNode = {
      id: 'saved',
      name: 'Saved Node',
      description: 'Test node',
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
    
    const savedWorkflow = {
      nodesById: {
        saved: {
          ...savedNode,
        }
      },
      nodeIds: ['saved'],
      edges: []
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedWorkflow));
 
    const result = loadWorkflow();

    expect(result.nodeIds).toEqual(['saved']);
    expect(result.nodesById['saved'].name).toBe('Saved Node');
  });

  it('should use initial workflow when localStorage contains invalid JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{ invalid json }');
    
    expect(loadWorkflow()).toBe(initWorkFlow);
  });

  it('should use initial workflow when localStorage contains invalid workflow structure', () => {
    const invalidWorkflow = {
      nodesById: {},
      nodeIds: 'not-an-array',
      edges: []
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invalidWorkflow));
    
    expect(loadWorkflow()).toBe(initWorkFlow);
  });

  it('should use initial workflow when localStorage contains invalid node data', () => {
    const invalidWorkflow = {
      nodesById: {
        '1': null
      },
      nodeIds: ['1'],
      edges: []
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invalidWorkflow));
    
    expect(loadWorkflow()).toBe(initWorkFlow);
  });
});