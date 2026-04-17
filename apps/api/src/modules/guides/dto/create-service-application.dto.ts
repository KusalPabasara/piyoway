import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsArray, IsEmail, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class CreateServiceApplicationDto {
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

  @ApiProperty({ example: "Southern Coast Cabs" })
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  businessName!: string;

  @ApiProperty({ type: [String], example: ["Galle", "Matara"] })
  @IsArray()
  @IsString({ each: true })
  serviceAreas!: string[];

  @ApiProperty({ example: "USD 40/day" })
  @IsString()
  @MaxLength(120)
  pricingInfo!: string;

  @ApiPropertyOptional({ example: "Daily" })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  availability?: string;

  @ApiPropertyOptional({ example: "whatsapp" })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  preferredContact?: string;

  @ApiPropertyOptional({ example: "Airport pickups and city transfers" })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  details?: string;

  @ApiPropertyOptional({ example: "https://res.cloudinary.com/.../service-image.webp" })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  image?: string;
}
