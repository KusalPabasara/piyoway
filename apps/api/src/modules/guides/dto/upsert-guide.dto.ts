import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ListingType, PublishStatus } from "@prisma/client";
import { IsArray, IsBoolean, IsEmail, IsEnum, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength } from "class-validator";

export class UpsertGuideDto {
  @ApiPropertyOptional({ enum: ListingType, default: ListingType.GUIDE })
  @IsOptional()
  @IsEnum(ListingType)
  listingType?: ListingType;

  @ApiPropertyOptional({ example: "galle" })
  @IsOptional()
  @IsString()
  regionSlug?: string;

  @ApiProperty({ example: "Nadeesha Fernando" })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: "Experienced guide for heritage and coastal tours." })
  @IsString()
  @MinLength(10)
  @MaxLength(4000)
  description!: string;

  @ApiPropertyOptional({ example: "https://example.com/guide.jpg" })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({ type: [String], example: ["English", "Sinhala"] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  languages?: string[];

  @ApiPropertyOptional({ example: "Heritage" })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  specialization?: string;

  @ApiPropertyOptional({ type: [String], example: ["Heritage", "Walking Tours"] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specializationAreas?: string[];

  @ApiPropertyOptional({ type: [String], example: ["Galle", "Matara"] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  workingAreas?: string[];

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  islandWide?: boolean;

  @ApiPropertyOptional({ example: "8 years" })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  experience?: string;

  @ApiPropertyOptional({ example: 2019 })
  @IsOptional()
  @IsInt()
  @Min(1980)
  @Max(2100)
  experienceStartYear?: number;

  @ApiPropertyOptional({ example: 4.7 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  rating?: number;

  @ApiPropertyOptional({ example: "guide@example.com" })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: "+94 77 123 4567" })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  phone?: string;

  @ApiPropertyOptional({ example: "+94771234567" })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  whatsapp?: string;

  @ApiPropertyOptional({ example: "whatsapp" })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  contactPreference?: string;

  @ApiPropertyOptional({ example: "+94 77 123 4567" })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  contact?: string;

  @ApiPropertyOptional({ example: "Guide for heritage, food, and island-wide cultural tours." })
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  bio?: string;

  @ApiProperty({ example: 7 })
  @IsInt()
  @Min(1)
  @Max(100000)
  pricingAmount!: number;

  @ApiPropertyOptional({ example: "USD", default: "USD" })
  @IsOptional()
  @IsString()
  @MaxLength(8)
  pricingCurrency?: string;

  @ApiPropertyOptional({ example: "day", default: "day" })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  pricingUnit?: string;

  @ApiProperty({ example: "USD 7/day" })
  @IsString()
  @MaxLength(120)
  pricingRange!: string;

  @ApiPropertyOptional({ enum: PublishStatus, default: PublishStatus.DRAFT })
  @IsOptional()
  @IsEnum(PublishStatus)
  status?: PublishStatus;
}
