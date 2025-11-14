import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class UnitService {
  /**
   * Convert quantity from one unit to another
   */
  async convert(
    fromUnitId: number,
    toUnitId: number,
    quantity: number
  ): Promise<number> {
    // If same unit, return same quantity
    if (fromUnitId === toUnitId) {
      return quantity;
    }

    // Get conversion factor
    const conversion = await prisma.unitConversion.findUnique({
      where: {
        fromUnitId_toUnitId: {
          fromUnitId,
          toUnitId,
        },
      },
    });

    if (!conversion) {
      throw new AppError(
        400,
        `No conversion available from unit ${fromUnitId} to ${toUnitId}`
      );
    }

    return quantity * Number(conversion.factor);
  }

  /**
   * Get all units
   */
  async getAllUnits() {
    return prisma.unit.findMany({
      include: {
        group: true,
      },
      orderBy: {
        groupId: 'asc',
      },
    });
  }

  /**
   * Get units by group
   */
  async getUnitsByGroup(groupCode: string) {
    const group = await prisma.unitGroup.findUnique({
      where: { code: groupCode },
      include: {
        units: true,
      },
    });

    if (!group) {
      throw new AppError(404, `Unit group ${groupCode} not found`);
    }

    return group.units;
  }

  /**
   * Get all unit groups
   */
  async getAllGroups() {
    return prisma.unitGroup.findMany({
      include: {
        units: true,
      },
    });
  }

  /**
   * Convert to base unit (grams for mass, ml for volume)
   */
  async convertToBase(
    unitId: number,
    quantity: number,
    ingredientId?: string
  ): Promise<{ quantity: number; unitCode: string }> {
    const unit = await prisma.unit.findUnique({
      where: { id: unitId },
      include: { group: true },
    });

    if (!unit) {
      throw new AppError(404, 'Unit not found');
    }

    // Determine base unit based on group
    let baseUnitCode: string;
    if (unit.group.code === 'mass') {
      baseUnitCode = 'g';
    } else if (unit.group.code === 'volume') {
      baseUnitCode = 'ml';
    } else {
      // Count units don't convert
      return { quantity, unitCode: unit.code };
    }

    const baseUnit = await prisma.unit.findUnique({
      where: { code: baseUnitCode },
    });

    if (!baseUnit) {
      throw new AppError(404, `Base unit ${baseUnitCode} not found`);
    }

    const convertedQty = await this.convert(unitId, baseUnit.id, quantity);
    return { quantity: convertedQty, unitCode: baseUnitCode };
  }

  /**
   * Convert between mass and volume using ingredient density
   */
  async convertMassToVolume(
    ingredientId: string,
    massInGrams: number
  ): Promise<number> {
    const density = await prisma.ingredientDensity.findUnique({
      where: { ingredientId },
    });

    if (!density) {
      throw new AppError(
        400,
        'Ingredient density not available for mass-volume conversion'
      );
    }

    // Volume (ml) = Mass (g) / Density (g/ml)
    return massInGrams / Number(density.densityGPerMl);
  }

  async convertVolumeToMass(
    ingredientId: string,
    volumeInMl: number
  ): Promise<number> {
    const density = await prisma.ingredientDensity.findUnique({
      where: { ingredientId },
    });

    if (!density) {
      throw new AppError(
        400,
        'Ingredient density not available for volume-mass conversion'
      );
    }

    // Mass (g) = Volume (ml) * Density (g/ml)
    return volumeInMl * Number(density.densityGPerMl);
  }
}

export const unitService = new UnitService();
