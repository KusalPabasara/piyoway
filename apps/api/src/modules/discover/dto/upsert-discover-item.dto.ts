import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { DiscoverCategory, DiscoverTransportMode, PriceLevel, PublishStatus } from "@prisma/client";
import { Type } from "class-transformer";
import { IsArray, IsBoolean, IsEnum, IsNumber, IsOptional, IsString, MaxLength, MinLength, ValidateNested } from "class-validator";

class DiscoverRecommendationDto {
  @IsString()
  kind!: string;

  @IsString()
  type!: string;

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

export class UpsertDiscoverItemDto {
  @ApiProperty({ example: "featured-1" })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  slug!: string;

  @ApiProperty({ enum: DiscoverCategory })
  @IsEnum(DiscoverCategory)
  category!: DiscoverCategory;

  @ApiProperty({ example: "The Pekoe Trail" })
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  title!: string;

  @ApiPropertyOptional({ example: "Central Highlands" })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  subtitle?: string;

  @ApiProperty({ example: "/images/experiences/proketail.webp" })
  @IsString()
  image!: string;

  @ApiProperty({ example: "A 300km walking trail through tea plantations and hill country villages." })
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  shortDescription!: string;

  @ApiProperty({ example: "Long-form detail content." })
  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  longDescription!: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  highlights?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tips?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  warnings?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  bestTime?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  spiceLevel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  regionLabel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  dateLabel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  monthLabel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  lat?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  lng?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  district?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  price?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  rating?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  duration?: string;

  @ApiPropertyOptional({ enum: DiscoverTransportMode, isArray: true })
  @IsOptional()
  @IsArray()
  @IsEnum(DiscoverTransportMode, { each: true })
  transportModes?: DiscoverTransportMode[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  transportTips?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(800)
  gettingThere?: string;

  @ApiPropertyOptional({ type: [DiscoverRecommendationDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DiscoverRecommendationDto)
  recommendations?: DiscoverRecommendationDto[];

  @ApiPropertyOptional({ type: [DiscoverNearbyPlaceDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DiscoverNearbyPlaceDto)
  nearbyPlaces?: DiscoverNearbyPlaceDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1200)
  safety?: string;

  @ApiPropertyOptional({ enum: PublishStatus, default: PublishStatus.DRAFT })
  @IsOptional()
  @IsEnum(PublishStatus)
  status?: PublishStatus;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  highlighted?: boolean;
}
