import { config } from './config.js';
import { AppError } from './errors.js';
import type { ServerAnalysis } from './types.js';

/**
 * Short-lived, server-side store of analysed media. The browser only ever receives
 * opaque option IDs; selectors and extractor output never leave the worker.
 */
class AnalysisStore {
  private readonly items = new Map<string, ServerAnalysis>();

  put(record: ServerAnalysis): void {
    this.items.set(record.id, record);
    if (this.items.size > config.maxAnalyses) {
      const oldest = [...this.items.values()].sort((a, b) => a.createdAt - b.createdAt)[0];
      if (oldest) this.items.delete(oldest.id);
    }
  }

  get(id: string): ServerAnalysis {
    const record = this.items.get(id);
    if (!record) {
      throw new AppError('ANALYSIS_NOT_FOUND', 409, 'This analysis has expired. Analyze the link again to continue.');
    }
    if (record.expiresAt < Date.now()) {
      this.items.delete(id);
      throw new AppError('ANALYSIS_NOT_FOUND', 409, 'This analysis has expired. Analyze the link again to continue.');
    }
    return record;
  }

  sweep(): void {
    const now = Date.now();
    for (const [id, record] of this.items) {
      if (record.expiresAt < now) this.items.delete(id);
    }
  }
}

export const analysisStore = new AnalysisStore();
