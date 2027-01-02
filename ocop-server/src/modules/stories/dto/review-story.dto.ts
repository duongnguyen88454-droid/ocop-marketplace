import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  STORY_REVIEW_ACTIONS,
  type StoryReviewAction,
} from '../interfaces/story.interface.js';

export class ReviewStoryDto {
  @IsIn(STORY_REVIEW_ACTIONS)
  action: StoryReviewAction;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  seoTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  seoDescription?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  rejectReason?: string;
}

