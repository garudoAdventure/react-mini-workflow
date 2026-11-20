export async function getErrorMessage(res: Response): Promise<string> {
  let message = `HTTP Error: ${res.status}`;
  
  try {
    const errorData: unknown = await res.json();
    if (
      typeof errorData === 'object' &&
      errorData !== null &&
      'message' in errorData &&
      typeof errorData.message === 'string'
    ) {
      message = errorData.message;
    }
  } catch(err) {

  }
  return message;
}