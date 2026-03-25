import { GuideRequestStatus, GuideRequestType } from "@prisma/client";
import { IsEnum, IsInt, IsOptional, Max, Min } from "class-validator";

export class ListGuideRequestsDto {
  @IsOptional()
  @IsEnum(GuideRequestType)
  type?: GuideRequestType;

  @IsOptional()
  @IsEnum(GuideRequestStatus)
  status?: GuideRequestStatus;

  @IsOptional()
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;
}
