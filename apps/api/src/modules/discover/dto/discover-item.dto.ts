import { Type } from 'class-transformer';
import {
  IsString, IsOptional, IsArray, IsNumber, IsBoolean, IsEnum,
  ValidateNested, IsDateString,
} from 'class-validator';
import {
  DiscoverContentCategory,
  DiscoverRecommendationKind,
  DiscoverRecommendationType,
  DiscoverTransportMode,
  PriceLevel,
  PublishStatus,
  SpiceLevel,
} from '@prisma/client';

class DiscoverRecommendationDto {
  @IsEnum(DiscoverRecommendationKind)
  kind!: DiscoverRecommendationKind;

  @IsEnum(DiscoverRecommendationType)
  type!: DiscoverRecommendationType;

  @IsString()
  name!: string;

  @IsOptional()
  @IsEnum(PriceLevel)
  priceLevel?: PriceLevel;

  @IsOptional()
  @IsString()
  distance?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsNumber()
  lat?: number;

  @IsOptional()
  @IsNumber()
  lng?: number;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  district?: string;
}

class DiscoverNearbyPlaceDto {
  @IsString()
  name!: string;

  @IsString()
  type!: string;

  @IsOptional()
  @IsString()
  distance?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  lat?: number;

  @IsOptional()
  @IsNumber()
  lng?: number;
}

export class CreateDiscoverItemDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  @IsOptional()
  @IsString()
  shortDescription?: string;

  @IsOptional()
  @IsString()
  longDescription?: string;

  @IsString()
  description!: string;

  @IsOptional()
  @IsString()
  primaryImage?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @IsNumber()
  lat?: number;

  @IsOptional()
  @IsNumber()
  lng?: number;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  district?: string;

  @IsOptional()
  @IsString()
  bestTime?: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsString()
  price?: string;

  @IsOptional()
  @IsEnum(PriceLevel)
  priceLevel?: PriceLevel;

  @IsEnum(DiscoverContentCategory)
  discoverCategory!: DiscoverContentCategory;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  highlights?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tips?: string[];

  @IsOptional()
  @IsNumber()
  rating?: number;

  @IsOptional()
  @IsBoolean()
  highlighted?: boolean;

  @IsOptional()
  @IsEnum(SpiceLevel)
  spiceLevel?: SpiceLevel;

  @IsOptional()
  @IsString()
  eventMonth?: string;

  @IsOptional()
  @IsString()
  eventDate?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsString()
  regionId!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagNames?: string[];

  @IsOptional()
  @IsArray()
  @IsEnum(DiscoverTransportMode, { each: true })
  transportModes?: DiscoverTransportMode[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  transportTips?: string[];

  @IsOptional()
  @IsString()
  gettingThere?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DiscoverRecommendationDto)
  recommendations?: DiscoverRecommendationDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DiscoverNearbyPlaceDto)
  nearbyPlaces?: DiscoverNearbyPlaceDto[];

  @IsOptional()
  @IsString()
  safety?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  warnings?: string[];

  @IsOptional()
  @IsEnum(PublishStatus)
  status?: PublishStatus;
}

export class UpdateDiscoverItemDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  @IsOptional()
  @IsString()
  shortDescription?: string;

  @IsOptional()
  @IsString()
  longDescription?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  primaryImage?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @IsNumber()
  lat?: number;

  @IsOptional()
  @IsNumber()
  lng?: number;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  district?: string;

  @IsOptional()
  @IsString()
  bestTime?: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsString()
  price?: string;

  @IsOptional()
  @IsEnum(PriceLevel)
  priceLevel?: PriceLevel;

  @IsOptional()
  @IsEnum(DiscoverContentCategory)
  discoverCategory?: DiscoverContentCategory;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  highlights?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tips?: string[];

  @IsOptional()
  @IsNumber()
  rating?: number;

  @IsOptional()
  @IsBoolean()
  highlighted?: boolean;

  @IsOptional()
  @IsEnum(SpiceLevel)
  spiceLevel?: SpiceLevel;

  @IsOptional()
  @IsString()
  eventMonth?: string;

  @IsOptional()
  @IsString()
  eventDate?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  regionId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagNames?: string[];

  @IsOptional()
  @IsArray()
  @IsEnum(DiscoverTransportMode, { each: true })
  transportModes?: DiscoverTransportMode[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  transportTips?: string[];

  @IsOptional()
  @IsString()
  gettingThere?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DiscoverRecommendationDto)
  recommendations?: DiscoverRecommendationDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DiscoverNearbyPlaceDto)
  nearbyPlaces?: DiscoverNearbyPlaceDto[];

  @IsOptional()
  @IsString()
  safety?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  warnings?: string[];

  @IsOptional()
  @IsEnum(PublishStatus)
  status?: PublishStatus;
}
