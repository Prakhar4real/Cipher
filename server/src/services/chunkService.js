const CHUNK_SIZE = 1200;
const CHUNK_OVERLAP = 200;

const splitText = (text) => {
  const chunks = [];

  let start = 0;

  while (start < text.length) {
    let end = Math.min(start + CHUNK_SIZE, text.length);

    if (end < text.length) {
      let boundary = text.lastIndexOf("\n\n", end);

      if (boundary < start + CHUNK_SIZE * 0.5) {
        const sentenceBoundary = Math.max(
          text.lastIndexOf(". ", end),
          text.lastIndexOf("? ", end),
          text.lastIndexOf("! ", end)
        );

        if (sentenceBoundary >= start + CHUNK_SIZE * 0.5) {
          boundary = sentenceBoundary + 1;
        } else {
          boundary = text.lastIndexOf(" ", end);
        }
      }

      if (boundary >= start + CHUNK_SIZE * 0.5) {
        end = boundary;
      }
    }

    const chunk = text.slice(start, end).trim();

    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    if (end >= text.length) {
      break;
    }

    start = end - CHUNK_OVERLAP;
  }

  return chunks;
};

export const createChunks = (pages) => {
  const chunks = [];
  let chunkIndex = 0;

  for (const page of pages) {
    const pageChunks = splitText(page.text);

    for (const text of pageChunks) {
      chunks.push({
        pageNumber: page.pageNumber,
        chunkIndex,
        text
      });

      chunkIndex++;
    }
  }

  return chunks;
};