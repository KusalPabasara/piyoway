import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsArray, IsBoolean, IsEmail, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from "class-validator";

export class CreateGuideApplicationDto {
  @ApiProperty({ example: "Kasun Perera" })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  fullName!: string;

  @ApiProperty({ example: "kasun@example.com" })
  @IsEmail()
  email!: string;

  @ApiPropertyOptional({ example: "+94 77 123 4567" })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string;

  @ApiPropertyOptional({ example: "+94771234567" })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  whatsapp?: string;

  @ApiProperty({ type: [String], example: ["English", "Sinhala"] })
  @IsArray()
  @IsString({ each: true })
  languages!: string[];

  @ApiPropertyOptional({ type: [String], example: ["SLTDA Certified Guide"] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  certifications?: string[];

  @ApiProperty({ type: [String], example: ["Heritage", "Food Tours"] })
  @IsArray()
  @IsString({ each: true })
  specializationAreas!: string[];

  @ApiProperty({ type: [String], example: ["Galle", "Matara"] })
  @IsArray()
  @IsString({ each: true })
  workingAreas!: string[];

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  islandWide?: boolean;

  @ApiProperty({ type: [String], example: ["Galle Fort", "Unawatuna", "Mirissa"] })
  @IsArray()
  @IsString({ each: true })
  coverageArea!: string[];

  @ApiProperty({ example: 2019 })
  @IsInt()
  @Min(1980)
  @Max(2100)
  experienceStartYear!: number;

  @ApiPropertyOptional({ example: "https://example.com/guide.jpg" })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  profileImage?: string;

  @ApiPropertyOptional({ example: "whatsapp" })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  preferredContact?: string;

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
  pricingInfo!: string;

  @ApiPropertyOptional({ example: "8 years of heritage and walking tour experience." })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  bio?: string;
}
