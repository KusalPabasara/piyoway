import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsArray, IsEmail, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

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

  @ApiProperty({ type: [String], example: ["English", "Sinhala"] })
  @IsArray()
  @IsString({ each: true })
  languages!: string[];

  @ApiPropertyOptional({ type: [String], example: ["SLTDA Certified Guide"] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  certifications?: string[];

  @ApiProperty({ type: [String], example: ["Galle Fort", "Unawatuna", "Mirissa"] })
  @IsArray()
  @IsString({ each: true })
  coverageArea!: string[];

  @ApiPropertyOptional({ example: "USD 60/day" })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  pricingInfo?: string;

  @ApiPropertyOptional({ example: "8 years of heritage and walking tour experience." })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  bio?: string;
}
