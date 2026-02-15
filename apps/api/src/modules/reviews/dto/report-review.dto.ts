import { IsString, MinLength } from "class-validator";

export class ReportReviewDto {
  @IsString()
  @MinLength(3)
  reason!: string;
}
