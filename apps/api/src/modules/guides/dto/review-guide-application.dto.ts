import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { GuideApplicationStatus } from "@prisma/client";
import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";

export class ReviewGuideApplicationDto {
  @ApiProperty({ enum: [GuideApplicationStatus.APPROVED, GuideApplicationStatus.REJECTED] })
  @IsEnum(GuideApplicationStatus)
  status!: GuideApplicationStatus;

  @ApiPropertyOptional({ example: "Strong language coverage and valid credentials." })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  adminNotes?: string;
}
