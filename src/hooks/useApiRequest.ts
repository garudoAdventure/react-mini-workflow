import { useCallback, useEffect, useRef, useState } from "react";
import type { HttpMethod } from "../types/workflow";
import { getErrorMessage } from "../utils/apiError";

type ApiRequestOptions = {
  url: string;
  method: HttpMethod;
  contentType: string;
  authorization: string;
};

type ApiRequestResult = {
  data: unknown;
  loading: boolean;
  error: string | null;
  execute: (options: ApiRequestOptions) => Promise<void>;
  cancel: () => void;
  reset: () => void;
};

export function useApiRequest(): ApiRequestResult {
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const controllerRef = useRef<AbortController | null>(null);

  const execute = useCallback(async(options: ApiRequestOptions) => {
    controllerRef.current?.abort();

    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setData(null);
    setError(null);

    try {
      const res = await fetch(options.url, {
        method: options.method,
        headers: {
          'Content-Type': options.contentType,
          Authorization: options.authorization
        },
        signal: controller.signal
      });

      if (!res.ok) {
        throw new Error(await getErrorMessage(res));
      }

      const result = await res.json();
      if (controllerRef.current === controller) {
        setData(result);
      }
    
    } catch(err) {
      if (controllerRef.current !== controller) return;
      setError(err instanceof Error ? err.message : 'Unknown error');
    
    } finally {
      if (controllerRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setLoading(false);
  }, []);

  const reset = useCallback(() => {
    cancel();
    setData(null);
    setError(null);
  }, [cancel]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    }
  }, []);

  return { data, loading, error, execute, cancel, reset };
}