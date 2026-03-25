import { EssentialsService } from "./essentials.service";
import { PrismaService } from "../../prisma/prisma.service";

describe("EssentialsService", () => {
  const prisma = {
    emergencyContact: {
      findMany: jest.fn()
    },
    keyLocation: {
      findMany: jest.fn()
    },
    phraseSet: {
      findMany: jest.fn()
    }
  } as unknown as PrismaService;

  const service = new EssentialsService(prisma);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("lists emergency contacts ordered by name", async () => {
    const contacts = [{ id: "ec-1", name: "Ambulance" }, { id: "ec-2", name: "Police" }];
    (prisma.emergencyContact.findMany as jest.Mock).mockResolvedValue(contacts);

    const result = await service.getEmergencyContacts();

    expect(result).toEqual(contacts);
    expect(prisma.emergencyContact.findMany).toHaveBeenCalledWith({
      orderBy: { name: "asc" }
    });
  });

  it("lists key locations ordered by category", async () => {
    const locations = [{ id: "kl-1", category: "Hospital" }];
    (prisma.keyLocation.findMany as jest.Mock).mockResolvedValue(locations);

    const result = await service.getKeyLocations();

    expect(result).toEqual(locations);
    expect(prisma.keyLocation.findMany).toHaveBeenCalledWith({
      orderBy: { category: "asc" }
    });
  });

  it("lists phrase sets with phrases included", async () => {
    const phraseSets = [{ id: "ps-1", name: "Greetings", phrases: [{ id: "p-1", english: "Hello" }] }];
    (prisma.phraseSet.findMany as jest.Mock).mockResolvedValue(phraseSets);

    const result = await service.getPhraseSets();

    expect(result).toEqual(phraseSets);
    expect(prisma.phraseSet.findMany).toHaveBeenCalledWith({
      include: { phrases: true },
      orderBy: { name: "asc" }
    });
  });
});
