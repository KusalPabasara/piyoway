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
    preferences?: string[];

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    startLat?: number;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    startLng?: number;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    endLat?: number;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    endLng?: number;

    @ApiPropertyOptional({ enum: [1, 2] })
    @IsNumber()
    @IsOptional()
    transferDayMaxSightseeing?: number;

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

    @ApiPropertyOptional({ type: [String], description: 'Persisted checklist of completed itinerary item IDs' })
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    completedItemIds?: string[];

    @ApiPropertyOptional({ type: [String], description: 'Persisted checklist of checked travel essentials labels' })
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    checkedEssentials?: string[];
}

export class CreateItineraryItemDto {
    @ApiProperty()
    @IsNumber()
    @Min(0)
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

    @ApiPropertyOptional({ description: 'Latitude for POI location' })
    @IsNumber()
    @IsOptional()
    snapshotLat?: number;

    @ApiPropertyOptional({ description: 'Longitude for POI location' })
    @IsNumber()
    @IsOptional()
    snapshotLng?: number;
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

    @ApiPropertyOptional({ example: 2, minimum: 1, maximum: 20 })
    @IsNumber()
    @Min(1)
    @Max(20)
    @IsOptional()
    travelers?: number;

    @ApiPropertyOptional({ enum: ['RELAXED', 'MODERATE', 'ACTIVE'], example: 'MODERATE' })
    @IsString()
    @IsOptional()
    travelPace?: 'RELAXED' | 'MODERATE' | 'ACTIVE';

    @ApiPropertyOptional({ example: "08:00" })
    @IsString()
    @IsOptional()
    startTime?: string;

    @ApiPropertyOptional({ enum: ['LOW', 'MEDIUM', 'HIGH'], example: 'MEDIUM' })
    @IsString()
    @IsOptional()
    budget?: 'LOW' | 'MEDIUM' | 'HIGH';

    @ApiPropertyOptional({ description: 'Guide listing ID (optional)' })
    @IsString()
    @IsOptional()
    guideId?: string | null;

    @ApiPropertyOptional({ type: PreferenceSnapshotDto })
    @ValidateNested()
    @Type(() => PreferenceSnapshotDto)
    @IsOptional()
    preferencesSnapshot?: PreferenceSnapshotDto;
}

export class UpdateItineraryItemDto {
    @ApiPropertyOptional()
    @IsNumber()
    @Min(0)
    @IsOptional()
    dayNumber?: number;

    @ApiPropertyOptional({ enum: ['MORNING', 'AFTERNOON', 'EVENING'] })
    @IsString()
    @IsOptional()
    timeBlock?: 'MORNING' | 'AFTERNOON' | 'EVENING';

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    sortOrder?: number;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    notes?: string;
}
