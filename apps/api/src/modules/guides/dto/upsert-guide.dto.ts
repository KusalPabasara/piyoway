import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { PublishStatus } from "@prisma/client";
import { IsArray, IsEnum, IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from "class-validator";

export class UpsertGuideDto {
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

  @ApiPropertyOptional({ example: "8 years" })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  experience?: string;

  @ApiPropertyOptional({ example: 4.7 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rating?: number;

  @ApiPropertyOptional({ example: "+94 77 123 4567" })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  contact?: string;

  @ApiPropertyOptional({ example: "USD 60/day" })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  pricingRange?: string;

  @ApiPropertyOptional({ enum: PublishStatus, default: PublishStatus.DRAFT })
  @IsOptional()
  @IsEnum(PublishStatus)
  status?: PublishStatus;
}
