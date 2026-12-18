import { createHash } from 'node:crypto';

export type HashableDoc = {
  title: string;
  description: string;
  raw: string;
};

export type EmbeddingSettings = {
  chunkerVersion: number;
  maxChunkSize: number;
  embeddingModel: string;
  dimensions: number;
  taskType: string;
};

export function hashDocContent(doc: HashableDoc, settings: EmbeddingSettings): string {
  const payload = JSON.stringify({
    title: doc.title,
    description: doc.description,
    raw: doc.raw,
    chunkerVersion: settings.chunkerVersion,
    maxChunkSize: settings.maxChunkSize,
    embeddingModel: settings.embeddingModel,
    dimensions: settings.dimensions,
    taskType: settings.taskType,
  });

  return createHash('sha256').update(payload).digest('hex').slice(0, 16);
}
