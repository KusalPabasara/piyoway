import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, IsOptional, IsString, MaxLength, ValidateNested } from "class-validator";

export class PhraseInputDto {
  @IsString()
  @MaxLength(120)
  english!: string;

  @IsString()
  @MaxLength(120)
  sinhala!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  pronunciation?: string;
}

export class CreatePhraseSetDto {
  @IsString()
  @MaxLength(120)
  name!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PhraseInputDto)
  phrases!: PhraseInputDto[];
}

export class UpdatePhraseSetDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PhraseInputDto)
  phrases?: PhraseInputDto[];
}
