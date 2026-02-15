import { NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { ListingsService } from "./listings.service";

describe("ListingsService", () => {
  const prisma = {
    region: { findFirst: jest.fn() },
    listing: { findMany: jest.fn(), count: jest.fn(), findFirst: jest.fn() },
    $transaction: jest.fn()
  } as unknown as PrismaService;

  const service = new ListingsService(prisma);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("throws when region does not exist", async () => {
    (prisma.region.findFirst as jest.Mock).mockResolvedValue(null);

    await expect(service.listByRegion("missing", { page: 1, limit: 20 })).rejects.toBeInstanceOf(
      NotFoundException
    );
  });

  it("returns paginated listings", async () => {
    (prisma.region.findFirst as jest.Mock).mockResolvedValue({ id: "r1", slug: "galle", name: "Galle" });
    (prisma.$transaction as jest.Mock).mockResolvedValue([[{ id: "l1", name: "Demo Hotel" }], 1]);

    const result = await service.listByRegion("galle", { page: 1, limit: 20 });

    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(1);
  });

  it("returns listing details", async () => {
    (prisma.listing.findFirst as jest.Mock).mockResolvedValue({ id: "l1", name: "Demo Hotel" });

    const result = await service.getById("l1");

    expect(result.id).toBe("l1");
  });
});
