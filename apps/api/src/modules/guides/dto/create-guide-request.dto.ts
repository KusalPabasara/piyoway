import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { GuideRequestType } from "@prisma/client";
import { IsArray, IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from "class-validator";

export class CreateGuideRequestDto {
  @ApiProperty({ enum: GuideRequestType, example: GuideRequestType.PROFILE_UPDATE })
  @IsEnum(GuideRequestType)
  type!: GuideRequestType;

  @ApiProperty({ example: "Update my pricing and working areas" })
  @IsString()
  @MinLength(4)
  @MaxLength(160)
  subject!: string;

  @ApiPropertyOptional({ example: "Need to update for the new season." })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  reason?: string;

  @ApiPropertyOptional({ example: "A traveler left an abusive review that needs checking." })
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  message?: string;

  @ApiPropertyOptional({ example: "Kasun Perera" })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  fullName?: string;

  @ApiPropertyOptional({ example: "Guide for heritage, walking, and food trails." })
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  bio?: string;

  @ApiPropertyOptional({ type: [String], example: ["Heritage", "Food Tours"] })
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

  @ApiPropertyOptional({ example: 2019 })
  @IsOptional()
  @IsInt()
  @Min(1980)
  @Max(2100)
  experienceStartYear?: number;

  @ApiPropertyOptional({ example: "https://example.com/guide.jpg" })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  image?: string;

  @ApiPropertyOptional({ type: [String], example: ["English", "Sinhala"] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  languages?: string[];

  @ApiPropertyOptional({ example: "guide@example.com" })
  @IsOptional()
  @IsString()
  @MaxLength(255)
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

  @ApiPropertyOptional({ example: 7 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100000)
  pricingAmount?: number;

  @ApiPropertyOptional({ example: "USD" })
  @IsOptional()
  @IsString()
  @MaxLength(8)
  pricingCurrency?: string;

  @ApiPropertyOptional({ example: "day" })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  pricingUnit?: string;
}
