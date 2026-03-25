import { ApiProperty } from "@nestjs/swagger";
import { GuideRequestStatus } from "@prisma/client";
import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";

export class ReviewGuideRequestDto {
  @ApiProperty({ enum: GuideRequestStatus, example: GuideRequestStatus.APPROVED })
  @IsEnum(GuideRequestStatus)
  status!: GuideRequestStatus;

  @ApiProperty({ required: false, example: "Please confirm your last active tour date." })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  adminNotes?: string;
}
