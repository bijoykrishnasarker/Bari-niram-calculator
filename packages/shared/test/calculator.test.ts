import { describe, expect, it } from 'vitest';

import {
  calculateDetailedHouseCost,
  calculateHouseCost,
  CalculatorInputSchema,
} from '../src';

describe('calculateHouseCost', () => {
  it('matches the default workbook example', () => {
    const result = calculateHouseCost({
      floorAreaSqFt: 1_000,
      floors: 2,
      constructionType: 'standard',
      location: 'other',
    });

    expect(result).toMatchObject({
      totalBuiltUpAreaSqFt: 2_000,
      effectiveRatePerSqFt: 3_500,
      totalCost: 7_000_000,
      estimatedMinimumCost: 6_000_000,
      estimatedMaximumCost: 9_000_000,
      potentialSavings: 700_000,
      budgetStatus: 'high',
      breakdown: {
        structure: 3_500_000,
        finishing: 2_100_000,
        electrical: 700_000,
        plumbing: 700_000,
      },
    });
  });

  it('matches the Dhaka example in the user guide', () => {
    const result = calculateHouseCost({
      floorAreaSqFt: 100,
      floors: 2,
      constructionType: 'standard',
      location: 'dhaka',
    });

    expect(result.effectiveRatePerSqFt).toBe(3_850);
    expect(result.totalCost).toBe(770_000);
  });

  it('keeps the workbook threshold exclusive', () => {
    const result = calculateHouseCost({
      floorAreaSqFt: 1_000,
      floors: 1,
      constructionType: 'economy',
      location: 'other',
    });

    expect(result.totalCost).toBe(3_000_000);
    expect(result.budgetStatus).toBe('affordable');
  });

  it('rejects unsupported floor counts and areas', () => {
    expect(() =>
      CalculatorInputSchema.parse({
        floorAreaSqFt: 0,
        floors: 0,
        constructionType: 'standard',
        location: 'other',
      }),
    ).toThrow();
  });
});

describe('calculateDetailedHouseCost', () => {
  it('computes 966 sft buildable area for 43x35 ft RAJUK plot', () => {
    const res = calculateDetailedHouseCost({
      landLength: 43,
      landWidth: 35,
      farRule: 'setback_far',
      areaZone: 'rajuk_city',
      buildingType: 'brick_slab',
      floors: 1,
      quality: 'standard',
    });

    expect(res.landAreaSqFt).toBe(1505);
    expect(res.perFloorAreaSqFt).toBe(966);
    expect(res.totalBuiltUpAreaSqFt).toBe(966);
    expect(res.stages.length).toBeGreaterThanOrEqual(8);
    expect(res.materials.length).toBe(9);
    expect(res.installments.reduce((acc, s) => acc + s.percent, 0)).toBe(100);
  });

  it('caps brick_slab and tin_semi at 2 floors and flags floorLimitExceeded', () => {
    const res = calculateDetailedHouseCost({
      buildingType: 'brick_slab',
      floors: 4,
      inputMode: 'house_area',
      houseAreaSqFt: 1000,
    });

    expect(res.floorLimitExceeded).toBe(true);
    expect(res.floors).toBe(2);
    expect(res.totalBuiltUpAreaSqFt).toBe(2000);
  });
});
