import { Transform } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { DiscoverContentCategory } from '@prisma/client';

export class DiscoverQueryDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.toUpperCase() : value))
  @IsEnum(DiscoverContentCategory)
  category?: DiscoverContentCategory;
}
