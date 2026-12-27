import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductImage } from '../products/entities/product-image.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { SearchQueryRepository } from './repositories/search-query.repository.js';
import { SearchController } from './search.controller.js';
import { SearchSuggestUseCase } from './use-cases/search-suggest.use-case.js';

@Module({
  imports: [TypeOrmModule.forFeature([Product, ProductImage])],
  controllers: [SearchController],
  providers: [SearchQueryRepository, SearchSuggestUseCase],
  exports: [SearchQueryRepository],
})
export class SearchModule {}
