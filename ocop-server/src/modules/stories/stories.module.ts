import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Product } from '../products/entities/product.entity.js';
import { Cooperative } from '../users/entities/cooperative.entity.js';
import { UsersModule } from '../users/users.module.js';
import { StoryProduct } from './entities/story-product.entity.js';
import { Story } from './entities/story.entity.js';
import { StoriesRepository } from './repositories/stories.repository.js';
import { StoryQueryRepository } from './repositories/story-query.repository.js';
import { StoriesController } from './stories.controller.js';
import { CreateAdminStoryUseCase } from './use-cases/create-admin-story.use-case.js';
import { CreateHtxStoryUseCase } from './use-cases/create-htx-story.use-case.js';
import { GetManageStoryByIdUseCase } from './use-cases/get-manage-story-by-id.use-case.js';
import { GetPublicStoryBySlugUseCase } from './use-cases/get-public-story-by-slug.use-case.js';
import { ListManageStoriesUseCase } from './use-cases/list-manage-stories.use-case.js';
import { ListPublicStoriesUseCase } from './use-cases/list-public-stories.use-case.js';
import { ReviewStoryUseCase } from './use-cases/review-story.use-case.js';
import { UpdateAdminStoryUseCase } from './use-cases/update-admin-story.use-case.js';
import { UpdateHtxStoryUseCase } from './use-cases/update-htx-story.use-case.js';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    TypeOrmModule.forFeature([Story, StoryProduct, Cooperative, Product]),
  ],
  controllers: [StoriesController],
  providers: [
    StoriesRepository,
    StoryQueryRepository,
    ListPublicStoriesUseCase,
    GetPublicStoryBySlugUseCase,
    ListManageStoriesUseCase,
    GetManageStoryByIdUseCase,
    CreateHtxStoryUseCase,
    CreateAdminStoryUseCase,
    UpdateHtxStoryUseCase,
    UpdateAdminStoryUseCase,
    ReviewStoryUseCase,
  ],
  exports: [StoriesRepository, StoryQueryRepository],
})
export class StoriesModule {}
