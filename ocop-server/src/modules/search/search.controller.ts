import { Controller, Get, Query } from '@nestjs/common';
import { SearchSuggestQueryDto } from './dto/search-suggest.query.dto.js';
import type { SearchSuggestResult } from './interfaces/search-suggest.interface.js';
import { SearchSuggestUseCase } from './use-cases/search-suggest.use-case.js';

/**
 * Controller công khai cho gợi ý tìm kiếm nhanh trên Storefront (`/api/v1/search`).
 */
@Controller('search')
export class SearchController {
  constructor(private readonly searchSuggestUseCase: SearchSuggestUseCase) {}

  // GET /api/v1/search/suggest?q=tra&limit=5
  @Get('suggest')
  suggest(@Query() query: SearchSuggestQueryDto): Promise<SearchSuggestResult> {
    return this.searchSuggestUseCase.execute(query);
  }
}

