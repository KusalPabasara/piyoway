import { ReviewTargetType } from "@prisma/client";
import { IsEnum, IsInt, IsString, Max, Min, MinLength } from "class-validator";

export class CreateReviewDto {
  @IsEnum(ReviewTargetType)
  targetType!: ReviewTargetType;

  @IsString()
  @MinLength(3)
  targetId!: string;

  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsString()
  @MinLength(5)
  text!: string;
}
