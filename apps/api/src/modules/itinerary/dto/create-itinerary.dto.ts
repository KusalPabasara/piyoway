import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, IsNotEmpty, IsNumber, IsOptional, Min, Max, IsDateString, IsArray, ValidateNested } from "class-validator";
import { Type } from "class-transformer";

export class PreferenceSnapshotDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    travelStyle?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    budgetRange?: string;

    @ApiPropertyOptional({ type: [String] })
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    interests?: string[];

    @ApiPropertyOptional({ type: [String] })
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    constraints?: string[];
}

export class CreateItineraryItemDto {
    @ApiProperty()
    @IsNumber()
    @Min(1)
    dayNumber!: number;

    @ApiProperty({ enum: ['MORNING', 'AFTERNOON', 'EVENING'] })
    @IsString()
    @IsNotEmpty()
    timeBlock!: "MORNING" | "AFTERNOON" | "EVENING";

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    poiId?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    notes?: string;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    sortOrder?: number;

    // Snapshot fields for POI data (used when POI is from frontend mock data)
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    snapshotTitle?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    snapshotImageUrl?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    snapshotLocation?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    snapshotCategory?: string;
}

export class CreateItineraryDto {
    @ApiPropertyOptional({ example: "galle" })
    @IsString()
    @IsOptional()
    regionSlug?: string;

    @ApiProperty({ example: "Summer Vacation" })
    @IsString()
    @IsNotEmpty()
    title!: string;

    @ApiProperty({ example: 3, minimum: 1, maximum: 30 })
    @IsNumber()
    @Min(1)
    @Max(30)
    daysCount!: number;

    @ApiPropertyOptional({ example: "2026-02-20" })
    @IsDateString()
    @IsOptional()
    startDate?: string;

    @ApiPropertyOptional({ type: PreferenceSnapshotDto })
    @ValidateNested()
    @Type(() => PreferenceSnapshotDto)
    @IsOptional()
    preferencesSnapshot?: PreferenceSnapshotDto;

    @ApiPropertyOptional({ type: [CreateItineraryItemDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateItineraryItemDto)
    @IsOptional()
    items?: CreateItineraryItemDto[];
}

export class UpdateItineraryDto {
    @ApiPropertyOptional({ example: "Summer Vacation" })
    @IsString()
    @IsOptional()
    title?: string;

    @ApiPropertyOptional({ example: 3, minimum: 1, maximum: 30 })
    @IsNumber()
    @Min(1)
    @Max(30)
    @IsOptional()
    daysCount?: number;

    @ApiPropertyOptional({ example: "2026-02-20" })
    @IsDateString()
    @IsOptional()
    startDate?: string;

    @ApiPropertyOptional({ type: PreferenceSnapshotDto })
    @ValidateNested()
    @Type(() => PreferenceSnapshotDto)
    @IsOptional()
    preferencesSnapshot?: PreferenceSnapshotDto;
}
