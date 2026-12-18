import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductImage } from './entities/product-image.entity.js';
import { Product } from './entities/product.entity.js';
import { WholesaleTier } from './entities/wholesale-tier.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Product, ProductImage, WholesaleTier])],
  exports: [TypeOrmModule],
})
export class ProductsModule {}
