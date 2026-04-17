import { Transform } from "class-transformer";
import { IsEnum, IsInt, IsOptional, Max, Min } from "class-validator";
import { GuideApplicationStatus } from "@prisma/client";

export enum ServiceApplicationType {
  GUIDES = "GUIDES",
  TRANSPORT = "TRANSPORT",
  HOTELS = "HOTELS",
  RESTAURANTS = "RESTAURANTS",
}

export class ListGuideApplicationsDto {
  @IsOptional()
  @IsEnum(GuideApplicationStatus)
  status?: GuideApplicationStatus;

  @IsOptional()
  @IsEnum(ServiceApplicationType)
  serviceType?: ServiceApplicationType;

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
