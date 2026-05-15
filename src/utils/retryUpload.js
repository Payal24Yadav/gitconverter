
export const retryUpload = async (fn, retries = 3, delay = 1000) => {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 0) throw error;
    await new Promise((resolve) => setTimeout(resolve, delay));
    return retryUpload(fn, retries - 1, delay * 1.5); // Exponential backoff
  }
};