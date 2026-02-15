import { Transform } from "class-transformer";
import { ReviewTargetType } from "@prisma/client";
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class ListReviewsDto {
  @IsEnum(ReviewTargetType)
  targetType!: ReviewTargetType;

  @IsString()
  targetId!: string;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 20;
}
