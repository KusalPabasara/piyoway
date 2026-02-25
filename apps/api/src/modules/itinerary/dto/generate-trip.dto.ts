import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  Min,
  Max,
  IsArray,
  IsDateString,
  IsEnum,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class GenerateTripDto {
  @ApiProperty({ example: 'My Galle Adventure' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 3, minimum: 1, maximum: 14 })
  @IsNumber()
  @Min(1)
  @Max(14)
  daysCount!: number;

  @ApiPropertyOptional({ example: '2026-03-15' })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiProperty({ enum: ['SOLO', 'COUPLE', 'GROUP', 'FAMILY'], example: 'COUPLE' })
  @IsString()
  @IsEnum(['SOLO', 'COUPLE', 'GROUP', 'FAMILY'])
  travelStyle!: 'SOLO' | 'COUPLE' | 'GROUP' | 'FAMILY';

  @ApiProperty({
    type: [String],
    example: ['heritage', 'beach', 'nature'],
    description: 'User interest/preference tags',
  })
  @IsArray()
  @IsString({ each: true })
  preferences!: string[];

  @ApiProperty({ enum: ['LOW', 'MEDIUM', 'HIGH'], example: 'MEDIUM' })
  @IsString()
  @IsEnum(['LOW', 'MEDIUM', 'HIGH'])
  budget!: 'LOW' | 'MEDIUM' | 'HIGH';

  @ApiProperty({ enum: ['RELAXED', 'MODERATE', 'ACTIVE'], example: 'MODERATE' })
  @IsString()
  @IsEnum(['RELAXED', 'MODERATE', 'ACTIVE'])
  travelPace!: 'RELAXED' | 'MODERATE' | 'ACTIVE';

  @ApiPropertyOptional({ example: 2, minimum: 1, maximum: 20 })
  @IsNumber()
  @Min(1)
  @Max(20)
  @IsOptional()
  travelers?: number;

  @ApiPropertyOptional({ example: 6.0267, description: 'Starting latitude' })
  @IsNumber()
  @IsOptional()
  startLat?: number;

  @ApiPropertyOptional({ example: 80.217, description: 'Starting longitude' })
  @IsNumber()
  @IsOptional()
  startLng?: number;

  @ApiPropertyOptional({ example: 6.0267, description: 'End latitude' })
  @IsNumber()
  @IsOptional()
  endLat?: number;

  @ApiPropertyOptional({ example: 80.217, description: 'End longitude' })
  @IsNumber()
  @IsOptional()
  endLng?: number;

  @ApiPropertyOptional({ example: 'galle', description: 'Region slug (defaults to galle)' })
  @IsString()
  @IsOptional()
  regionSlug?: string;
}

export class LockedItemDto {
  @ApiProperty({ description: 'POI ID to keep locked' })
  @IsString()
  @IsNotEmpty()
  poiId!: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Min(1)
  dayNumber!: number;

  @ApiProperty({ example: 0 })
  @IsNumber()
  @Min(0)
  sortOrder!: number;
}

export class RecalculateTripDto {
  @ApiProperty({ type: [LockedItemDto], description: 'Items the user wants to keep' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LockedItemDto)
  lockedItems!: LockedItemDto[];

  @ApiProperty({ example: 3, minimum: 1, maximum: 14 })
  @IsNumber()
  @Min(1)
  @Max(14)
  daysCount!: number;

  @ApiProperty({ enum: ['SOLO', 'COUPLE', 'GROUP', 'FAMILY'], example: 'COUPLE' })
  @IsString()
  @IsEnum(['SOLO', 'COUPLE', 'GROUP', 'FAMILY'])
  travelStyle!: 'SOLO' | 'COUPLE' | 'GROUP' | 'FAMILY';

  @ApiProperty({ type: [String], example: ['heritage', 'beach'] })
  @IsArray()
  @IsString({ each: true })
  preferences!: string[];

  @ApiProperty({ enum: ['LOW', 'MEDIUM', 'HIGH'], example: 'MEDIUM' })
  @IsString()
  @IsEnum(['LOW', 'MEDIUM', 'HIGH'])
  budget!: 'LOW' | 'MEDIUM' | 'HIGH';

  @ApiProperty({ enum: ['RELAXED', 'MODERATE', 'ACTIVE'], example: 'MODERATE' })
  @IsString()
  @IsEnum(['RELAXED', 'MODERATE', 'ACTIVE'])
  travelPace!: 'RELAXED' | 'MODERATE' | 'ACTIVE';

  @ApiPropertyOptional({ example: 6.0267 })
  @IsNumber()
  @IsOptional()
  startLat?: number;

  @ApiPropertyOptional({ example: 80.217 })
  @IsNumber()
  @IsOptional()
  startLng?: number;
}
