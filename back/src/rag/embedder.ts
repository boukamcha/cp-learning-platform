import { Injectable } from '@nestjs/common';

const MODEL = 'Xenova/all-MiniLM-L6-v2';
const BATCH = 16;

/** Turns text into unit-length vectors, using a small model run locally. */
@Injectable()
export class Embedder {
  private extractor?: Promise<any>;

  async embed(texts: string[]): Promise<number[][]> {
    const extract = await this.load();
    const vectors: number[][] = [];
    for (let i = 0; i < texts.length; i += BATCH) {
      const output = await extract(texts.slice(i, i + BATCH), {
        pooling: 'mean',
        normalize: true,
      });
      vectors.push(...(output.tolist() as number[][]));
    }
    return vectors;
  }

  /** Loaded on first use: the model (about 25 MB) is downloaded once. */
  private load() {
    this.extractor ??= import('@huggingface/transformers')
      .then(({ pipeline }) =>
        pipeline('feature-extraction', MODEL, { dtype: 'q8' }),
      )
      .catch((error) => {
        this.extractor = undefined;
        throw error;
      });
    return this.extractor;
  }
}
