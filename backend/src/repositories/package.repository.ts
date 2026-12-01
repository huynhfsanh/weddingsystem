import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { getIncludedEquipment, withIncludedEquipment } from "../services/package-benefits.service.js";

export const packageRepository = {
  list: async (filters: { search?: string; style?: string; minPrice?: number; maxPrice?: number; featured?: boolean }) => {
    const where: Prisma.WeddingPackageWhereInput = {
      isActive: true,
      ...(filters.search ? { name: { contains: filters.search } } : {}),
      ...(filters.style ? { style: filters.style } : {}),
      ...(filters.featured !== undefined ? { isFeatured: filters.featured } : {}),
      ...((filters.minPrice !== undefined || filters.maxPrice !== undefined)
        ? { basePrice: { gte: filters.minPrice, lte: filters.maxPrice } }
        : {}),
    };
    const [packages, equipment] = await Promise.all([prisma.weddingPackage.findMany({
      where,
      include: { packageItems: { include: { catalogItem: true } }, images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] } },
      orderBy: [{ isFeatured: "desc" }, { basePrice: "asc" }],
    }), getIncludedEquipment()]);
    return packages.map((pkg) => withIncludedEquipment(pkg, equipment));
  },
  findById: async (id: string) => { const [pkg, equipment] = await Promise.all([prisma.weddingPackage.findUnique({
    where: { id },
    include: { packageItems: { include: { catalogItem: true } }, images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] } },
  }), getIncludedEquipment()]); return pkg ? withIncludedEquipment(pkg, equipment) : null; },
  findBySlug: async (slug: string) => { const [pkg, equipment] = await Promise.all([prisma.weddingPackage.findUnique({
    where: { slug },
    include: { packageItems: { include: { catalogItem: true } }, images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] } },
  }), getIncludedEquipment()]); return pkg ? withIncludedEquipment(pkg, equipment) : null; },
};
