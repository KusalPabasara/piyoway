import { BadRequestException, InternalServerErrorException } from "@nestjs/common";
import { EssentialsController } from "./essentials.controller";
import { EssentialsService } from "./essentials.service";

describe("EssentialsController", () => {
  const essentialsService = {
    getEssentials: jest.fn(),
    getEmergencyContacts: jest.fn(),
    getKeyLocations: jest.fn(),
    getPhraseSets: jest.fn()
  } as unknown as EssentialsService;

  const controller = new EssentialsController(essentialsService);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("throws bad request when country query is missing", async () => {
    await expect(controller.getEssentials("")).rejects.toBeInstanceOf(BadRequestException);
  });

  it("returns country essentials when service succeeds", async () => {
    const payload = [{ id: "visa" }];
    (essentialsService.getEssentials as jest.Mock).mockResolvedValue(payload);

    const result = await controller.getEssentials("Germany");

    expect(result).toEqual(payload);
    expect(essentialsService.getEssentials).toHaveBeenCalledWith("Germany");
  });

  it("wraps service failure as internal server error", async () => {
    (essentialsService.getEssentials as jest.Mock).mockRejectedValue(new Error("provider unavailable"));

    await expect(controller.getEssentials("Germany")).rejects.toBeInstanceOf(InternalServerErrorException);
  });

  it("returns emergency contacts", async () => {
    const contacts = [{ id: "ec-1", name: "Police" }];
    (essentialsService.getEmergencyContacts as jest.Mock).mockResolvedValue(contacts);

    const result = await controller.getEmergency();

    expect(result).toEqual(contacts);
    expect(essentialsService.getEmergencyContacts).toHaveBeenCalledTimes(1);
  });

  it("returns key locations", async () => {
    const locations = [{ id: "kl-1", name: "Galle Police" }];
    (essentialsService.getKeyLocations as jest.Mock).mockResolvedValue(locations);

    const result = await controller.getLocations();

    expect(result).toEqual(locations);
    expect(essentialsService.getKeyLocations).toHaveBeenCalledTimes(1);
  });

  it("returns phrase sets", async () => {
    const phraseSets = [{ id: "ps-1", name: "Greetings", phrases: [] }];
    (essentialsService.getPhraseSets as jest.Mock).mockResolvedValue(phraseSets);

    const result = await controller.getPhrases();

    expect(result).toEqual(phraseSets);
    expect(essentialsService.getPhraseSets).toHaveBeenCalledTimes(1);
  });
});
