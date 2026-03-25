import { ApiProperty } from "@nestjs/swagger";
import { IsString, MaxLength, MinLength } from "class-validator";

export class TrackVisitDto {
  @ApiProperty({ example: "/explore" })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  path!: string;
}
