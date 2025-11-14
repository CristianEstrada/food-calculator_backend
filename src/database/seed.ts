import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seed() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  console.log('Clearing existing data...');
  await prisma.unitConversion.deleteMany();
  await prisma.unit.deleteMany();
  await prisma.unitGroup.deleteMany();

  // Create unit groups
  console.log('Creating unit groups...');
  const massGroup = await prisma.unitGroup.create({
    data: { code: 'mass' },
  });

  const volumeGroup = await prisma.unitGroup.create({
    data: { code: 'volume' },
  });

  const countGroup = await prisma.unitGroup.create({
    data: { code: 'count' },
  });

  // Create mass units
  console.log('Creating mass units...');
  const gram = await prisma.unit.create({
    data: { code: 'g', name: 'Gram', groupId: massGroup.id },
  });

  const kilogram = await prisma.unit.create({
    data: { code: 'kg', name: 'Kilogram', groupId: massGroup.id },
  });

  const milligram = await prisma.unit.create({
    data: { code: 'mg', name: 'Milligram', groupId: massGroup.id },
  });

  const ounce = await prisma.unit.create({
    data: { code: 'oz', name: 'Ounce', groupId: massGroup.id },
  });

  const pound = await prisma.unit.create({
    data: { code: 'lb', name: 'Pound', groupId: massGroup.id },
  });

  // Create volume units
  console.log('Creating volume units...');
  const milliliter = await prisma.unit.create({
    data: { code: 'ml', name: 'Milliliter', groupId: volumeGroup.id },
  });

  const liter = await prisma.unit.create({
    data: { code: 'L', name: 'Liter', groupId: volumeGroup.id },
  });

  const teaspoon = await prisma.unit.create({
    data: { code: 'tsp', name: 'Teaspoon', groupId: volumeGroup.id },
  });

  const tablespoon = await prisma.unit.create({
    data: { code: 'tbsp', name: 'Tablespoon', groupId: volumeGroup.id },
  });

  const cup = await prisma.unit.create({
    data: { code: 'cup', name: 'Cup', groupId: volumeGroup.id },
  });

  const fluidOunce = await prisma.unit.create({
    data: { code: 'fl oz', name: 'Fluid Ounce', groupId: volumeGroup.id },
  });

  // Create count units
  console.log('Creating count units...');
  const piece = await prisma.unit.create({
    data: { code: 'pc', name: 'Piece', groupId: countGroup.id },
  });

  // Create mass conversions (to grams)
  console.log('Creating mass conversions...');
  const massConversions = [
    // Gram conversions
    { from: gram.id, to: gram.id, factor: 1 },
    { from: gram.id, to: kilogram.id, factor: 0.001 },
    { from: gram.id, to: milligram.id, factor: 1000 },
    { from: gram.id, to: ounce.id, factor: 0.035274 },
    { from: gram.id, to: pound.id, factor: 0.00220462 },

    // Kilogram conversions
    { from: kilogram.id, to: gram.id, factor: 1000 },
    { from: kilogram.id, to: kilogram.id, factor: 1 },
    { from: kilogram.id, to: milligram.id, factor: 1000000 },
    { from: kilogram.id, to: ounce.id, factor: 35.274 },
    { from: kilogram.id, to: pound.id, factor: 2.20462 },

    // Milligram conversions
    { from: milligram.id, to: gram.id, factor: 0.001 },
    { from: milligram.id, to: kilogram.id, factor: 0.000001 },
    { from: milligram.id, to: milligram.id, factor: 1 },
    { from: milligram.id, to: ounce.id, factor: 0.000035274 },
    { from: milligram.id, to: pound.id, factor: 0.00000220462 },

    // Ounce conversions
    { from: ounce.id, to: gram.id, factor: 28.3495 },
    { from: ounce.id, to: kilogram.id, factor: 0.0283495 },
    { from: ounce.id, to: milligram.id, factor: 28349.5 },
    { from: ounce.id, to: ounce.id, factor: 1 },
    { from: ounce.id, to: pound.id, factor: 0.0625 },

    // Pound conversions
    { from: pound.id, to: gram.id, factor: 453.592 },
    { from: pound.id, to: kilogram.id, factor: 0.453592 },
    { from: pound.id, to: milligram.id, factor: 453592 },
    { from: pound.id, to: ounce.id, factor: 16 },
    { from: pound.id, to: pound.id, factor: 1 },
  ];

  // Create volume conversions (to milliliters)
  console.log('Creating volume conversions...');
  const volumeConversions = [
    // Milliliter conversions
    { from: milliliter.id, to: milliliter.id, factor: 1 },
    { from: milliliter.id, to: liter.id, factor: 0.001 },
    { from: milliliter.id, to: teaspoon.id, factor: 0.202884 },
    { from: milliliter.id, to: tablespoon.id, factor: 0.067628 },
    { from: milliliter.id, to: cup.id, factor: 0.00422675 },
    { from: milliliter.id, to: fluidOunce.id, factor: 0.033814 },

    // Liter conversions
    { from: liter.id, to: milliliter.id, factor: 1000 },
    { from: liter.id, to: liter.id, factor: 1 },
    { from: liter.id, to: teaspoon.id, factor: 202.884 },
    { from: liter.id, to: tablespoon.id, factor: 67.628 },
    { from: liter.id, to: cup.id, factor: 4.22675 },
    { from: liter.id, to: fluidOunce.id, factor: 33.814 },

    // Teaspoon conversions
    { from: teaspoon.id, to: milliliter.id, factor: 4.92892 },
    { from: teaspoon.id, to: liter.id, factor: 0.00492892 },
    { from: teaspoon.id, to: teaspoon.id, factor: 1 },
    { from: teaspoon.id, to: tablespoon.id, factor: 0.333333 },
    { from: teaspoon.id, to: cup.id, factor: 0.0208333 },
    { from: teaspoon.id, to: fluidOunce.id, factor: 0.166667 },

    // Tablespoon conversions
    { from: tablespoon.id, to: milliliter.id, factor: 14.7868 },
    { from: tablespoon.id, to: liter.id, factor: 0.0147868 },
    { from: tablespoon.id, to: teaspoon.id, factor: 3 },
    { from: tablespoon.id, to: tablespoon.id, factor: 1 },
    { from: tablespoon.id, to: cup.id, factor: 0.0625 },
    { from: tablespoon.id, to: fluidOunce.id, factor: 0.5 },

    // Cup conversions
    { from: cup.id, to: milliliter.id, factor: 236.588 },
    { from: cup.id, to: liter.id, factor: 0.236588 },
    { from: cup.id, to: teaspoon.id, factor: 48 },
    { from: cup.id, to: tablespoon.id, factor: 16 },
    { from: cup.id, to: cup.id, factor: 1 },
    { from: cup.id, to: fluidOunce.id, factor: 8 },

    // Fluid Ounce conversions
    { from: fluidOunce.id, to: milliliter.id, factor: 29.5735 },
    { from: fluidOunce.id, to: liter.id, factor: 0.0295735 },
    { from: fluidOunce.id, to: teaspoon.id, factor: 6 },
    { from: fluidOunce.id, to: tablespoon.id, factor: 2 },
    { from: fluidOunce.id, to: cup.id, factor: 0.125 },
    { from: fluidOunce.id, to: fluidOunce.id, factor: 1 },
  ];

  // Count conversions (piece to piece only)
  console.log('Creating count conversions...');
  const countConversions = [{ from: piece.id, to: piece.id, factor: 1 }];

  // Insert all conversions
  const allConversions = [
    ...massConversions,
    ...volumeConversions,
    ...countConversions,
  ];

  for (const conversion of allConversions) {
    await prisma.unitConversion.create({
      data: {
        fromUnitId: conversion.from,
        toUnitId: conversion.to,
        factor: conversion.factor,
      },
    });
  }

  console.log('✅ Database seeded successfully!');
  console.log(`   - ${massConversions.length} mass conversions`);
  console.log(`   - ${volumeConversions.length} volume conversions`);
  console.log(`   - ${countConversions.length} count conversions`);
}

seed()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
