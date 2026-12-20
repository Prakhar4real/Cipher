import ai from "../config/gemini.js";

const EMBEDDING_MODEL = "gemini-embedding-001";

const MAX_RETRIES = 3;
const INITIAL_DELAY = 5000;

const wait = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const generateEmbedding = async (text) => {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await ai.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: text,
      });

      return response.embeddings[0].values;
    } catch (error) {
      const isRateLimitError =
        error.status === 429 ||
        error.message?.includes("RESOURCE_EXHAUSTED");

      if (!isRateLimitError || attempt === MAX_RETRIES) {
        throw error;
      }

      const delay = INITIAL_DELAY * Math.pow(2, attempt);

      console.warn(
        `[EMBEDDING] Rate limit reached. Retrying in ${delay / 1000}s (attempt ${attempt + 1}/${MAX_RETRIES})`,
      );

      await wait(delay);
    }
  }
};