import { Injectable } from "@nestjs/common";
import { scorePoi, type ScoreInput } from "./engine/scoring";

@Injectable()
export class ItineraryService {
  calculateScore(input: ScoreInput) {
    return scorePoi(input);
  }
}
