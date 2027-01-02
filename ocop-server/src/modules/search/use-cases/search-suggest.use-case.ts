import { Injectable } from '@nestjs/common';
import type { SearchSuggestQueryDto } from '../dto/search-suggest.query.dto.js';
import type { SearchSuggestResult } from '../interfaces/search-suggest.interface.js';
import { SearchQueryRepository } from '../repositories/search-query.repository.js';

@Injectable()
export class SearchSuggestUseCase {
  constructor(private readonly searchQueryRepo: SearchQueryRepository) {}

  async execute(query: SearchSuggestQueryDto): Promise<SearchSuggestResult> {
    const keyword = query.q.trim();
    const limit = query.limit ?? 5;

    const products = await this.searchQueryRepo.suggestProducts(keyword, limit);

    return {
      keyword,
      products,
    };
  }
}

