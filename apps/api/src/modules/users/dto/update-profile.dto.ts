import { IsOptional, IsString, IsArray, IsIn } from "class-validator";

const TRAVEL_STYLES = ['SOLO', 'COUPLE', 'FAMILY', 'GROUP', 'BACKPACKER', 'LUXURY'];
const BUDGET_RANGES = ['LOW', 'MEDIUM', 'HIGH'];
const THEME_PREFERENCES = ['SYSTEM', 'LIGHT', 'DARK'];

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  profilePhotoUrl?: string;

  @IsOptional()
  @IsString()
  coverPhotoUrl?: string;

  @IsOptional()
  @IsIn(TRAVEL_STYLES, { message: `travelStyle must be one of: ${TRAVEL_STYLES.join(', ')}` })
  travelStyle?: string;

  @IsOptional()
  @IsIn(BUDGET_RANGES, { message: `budgetRange must be one of: ${BUDGET_RANGES.join(', ')}` })
  budgetRange?: string;

  @IsOptional()
  @IsIn(THEME_PREFERENCES, { message: `themePreference must be one of: ${THEME_PREFERENCES.join(', ')}` })
  themePreference?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  interests?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  constraints?: string[];
}
