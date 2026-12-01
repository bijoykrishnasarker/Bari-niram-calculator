import { z } from 'zod';

export const LengthUnitSchema = z.enum(['ft', 'in', 'cm', 'mm']);
export type LengthUnit = z.infer<typeof LengthUnitSchema>;

export const BuildingTypeSchema = z.enum(['rcc', 'brick_slab', 'tin_semi']);
export type BuildingType = z.infer<typeof BuildingTypeSchema>;

export const InputModeSchema = z.enum([
  'house_area',
  'land_area',
  'rooms',
  'dxf',
]);
export type InputMode = z.infer<typeof InputModeSchema>;

export const LandShapeSchema = z.enum(['rectangular', 'irregular']);
export type LandShape = z.infer<typeof LandShapeSchema>;

export const FarRuleSchema = z.enum([
  'setback_far',
  'setback_no_far',
  'full_land',
]);
export type FarRule = z.infer<typeof FarRuleSchema>;

export const AreaZoneSchema = z.enum(['rajuk_city', 'pourashava', 'village']);
export type AreaZone = z.infer<typeof AreaZoneSchema>;

export const QualityTierSchema = z.enum(['economy', 'standard', 'premium']);
export type QualityTier = z.infer<typeof QualityTierSchema>;

export const DEFAULT_MATERIAL_RATES = {
  cementPerBag: 550,
  rodPerKg: 96,
  brickPerPiece: 12,
  sylhetSandPerCft: 65,
  localSandPerCft: 30,
  stoneKhoaPerCft: 145,
  floorTilesPerSqFt: 110,
  wallTilesPerSqFt: 95,
  paintPerSqFt: 32,
  mainDoor: 35_000,
  roomDoor: 14_000,
  toiletDoor: 6_500,
  thaiWindowPerSqFt: 550,
  grillPerSqFt: 280,
  sanitaryPerToilet: 25_000,
  tankSepticBase: 120_000,
  liftPerUnit: 1_800_000,
  shutteringPerSqFt: 85,
  parkingTilesPerSqFt: 120,
} as const;

export const DetailedCalculatorInputSchema = z.object({
  unit: LengthUnitSchema.default('ft'),
  buildingType: BuildingTypeSchema.default('rcc'),
  inputMode: InputModeSchema.default('land_area'),
  landShape: LandShapeSchema.default('rectangular'),

  // Direct house area mode
  houseAreaSqFt: z.coerce.number().min(100).max(100_000).optional(),

  // Land area mode (in selected unit)
  landLength: z.coerce.number().positive().max(10_000).default(43),
  landWidth: z.coerce.number().positive().max(10_000).default(35),
  // Irregular 4-side + diagonal (in selected unit)
  sideNorth: z.coerce.number().positive().max(10_000).optional(),
  sideSouth: z.coerce.number().positive().max(10_000).optional(),
  sideEast: z.coerce.number().positive().max(10_000).optional(),
  sideWest: z.coerce.number().positive().max(10_000).optional(),
  diagonal: z.coerce.number().positive().max(15_000).optional(),

  // DXF extracted area
  dxfAreaSqFt: z.coerce.number().min(100).max(100_000).optional(),

  farRule: FarRuleSchema.default('setback_far'),
  areaZone: AreaZoneSchema.default('rajuk_city'),
  floors: z.coerce.number().int().min(1).max(30).default(1),

  // Plan & rooms
  flatsPerFloor: z.union([z.literal('auto'), z.coerce.number().int().min(1).max(4)]).default('auto'),
  bedroomsPerUnit: z.coerce.number().int().min(1).max(12).optional(),
  toiletsPerUnit: z.coerce.number().int().min(1).max(12).optional(),
  drawingDiningPerUnit: z.coerce.number().int().min(0).max(6).optional(),
  kitchenPerUnit: z.coerce.number().int().min(0).max(4).optional(),
  verandaPerUnit: z.coerce.number().int().min(0).max(8).optional(),
  totalRoomsPerFloor: z.coerce.number().int().min(1).max(40).optional(),
  columnCountOverride: z.coerce.number().int().min(4).max(200).optional(),

  withRoofSlab: z.boolean().default(true),
  quality: QualityTierSchema.default('standard'),

  // Inclusions
  includeSepticAndTank: z.boolean().default(true),
  includeElectrical: z.boolean().default(true),
  includePlumbing: z.boolean().default(true),
  includeTubewellPower: z.boolean().default(false),
  includeOutsideWork: z.boolean().default(false),
  includeDesignFee: z.boolean().default(false),
  includeBoundaryWall: z.boolean().default(false),

  // Detail overrides
  floorHeightFt: z.coerce.number().min(7).max(16).optional(),
  openingPercent: z.coerce.number().min(0).max(40).optional(),
  frontSetbackFt: z.coerce.number().min(0).max(50).optional(),
  backSetbackFt: z.coerce.number().min(0).max(50).optional(),
  sideSetbackFt: z.coerce.number().min(0).max(50).optional(),
  slabThicknessIn: z.coerce.number().min(3).max(12).optional(),

  // Labor & % overrides
  electricMaterialPerSqFt: z.coerce.number().min(0).max(2_000).optional(),
  electricLaborPerSqFt: z.coerce.number().min(0).max(1_000).optional(),
  civilLaborPerSqFt: z.coerce.number().min(0).max(2_000).optional(),
  plumbingMaterialPerSqFt: z.coerce.number().min(0).max(2_000).optional(),
  plumbingLaborPerSqFt: z.coerce.number().min(0).max(1_000).optional(),
  unexpectedPercent: z.coerce.number().min(0).max(30).optional(),

  // Material rate overrides
  cementPerBag: z.coerce.number().min(0).max(5_000).optional(),
  rodPerKg: z.coerce.number().min(0).max(1_000).optional(),
  brickPerPiece: z.coerce.number().min(0).max(200).optional(),
  sylhetSandPerCft: z.coerce.number().min(0).max(1_000).optional(),
  localSandPerCft: z.coerce.number().min(0).max(1_000).optional(),
  stoneKhoaPerCft: z.coerce.number().min(0).max(2_000).optional(),
  floorTilesPerSqFt: z.coerce.number().min(0).max(2_000).optional(),
  wallTilesPerSqFt: z.coerce.number().min(0).max(2_000).optional(),
  paintPerSqFt: z.coerce.number().min(0).max(500).optional(),
  mainDoor: z.coerce.number().min(0).max(500_000).optional(),
  roomDoor: z.coerce.number().min(0).max(200_000).optional(),
  toiletDoor: z.coerce.number().min(0).max(100_000).optional(),
  thaiWindowPerSqFt: z.coerce.number().min(0).max(5_000).optional(),
  grillPerSqFt: z.coerce.number().min(0).max(2_000).optional(),
  sanitaryPerToilet: z.coerce.number().min(0).max(500_000).optional(),
  tankSepticBase: z.coerce.number().min(0).max(2_000_000).optional(),
  liftPerUnit: z.coerce.number().min(0).max(20_000_000).optional(),
  shutteringPerSqFt: z.coerce.number().min(0).max(1_000).optional(),
  parkingTilesPerSqFt: z.coerce.number().min(0).max(2_000).optional(),
});

export type DetailedCalculatorInput = z.input<typeof DetailedCalculatorInputSchema>;

export type CostStage = {
  id: string;
  titleBn: string;
  titleEn: string;
  amount: number;
  percent: number;
};

export type MaterialBoqItem = {
  id: string;
  nameBn: string;
  nameEn: string;
  quantity: number;
  unitBn: string;
  unitEn: string;
  rate: number;
  amount: number;
};

export type InstallmentStage = {
  step: number;
  titleBn: string;
  titleEn: string;
  percent: number;
  amount: number;
};

export type DetailedCalculatorResult = {
  buildingType: BuildingType;
  floors: number;
  floorLimitExceeded: boolean;
  hasParkingGroundFloor: boolean;
  landLengthFt: number;
  landWidthFt: number;
  landAreaSqFt: number;
  setbacks: {
    frontFt: number;
    backFt: number;
    sideFt: number;
  };
  perFloorAreaSqFt: number;
  totalBuiltUpAreaSqFt: number;
  effectiveFlatsPerFloor: number;
  rooms: {
    bedroomsPerUnit: number;
    toiletsPerUnit: number;
    drawingDiningPerUnit: number;
    kitchenPerUnit: number;
    verandaPerUnit: number;
    totalColumns: number;
  };
  totalCost: number;
  costPerSqFt: number;
  costInLakhs: number;
  stages: CostStage[];
  materials: MaterialBoqItem[];
  installments: InstallmentStage[];
};

const UNIT_TO_FT: Record<LengthUnit, number> = {
  ft: 1,
  in: 1 / 12,
  cm: 1 / 30.48,
  mm: 1 / 304.8,
};

export function toFeet(value: number, unit: LengthUnit): number {
  return value * UNIT_TO_FT[unit];
}

function triangleArea(a: number, b: number, c: number): number {
  const s = (a + b + c) / 2;
  const val = s * (s - a) * (s - b) * (s - c);
  return val > 0 ? Math.sqrt(val) : 0;
}

export function calculateDetailedHouseCost(
  rawInput: DetailedCalculatorInput,
): DetailedCalculatorResult {
  const input = DetailedCalculatorInputSchema.parse(rawInput);
  const unit = input.unit;

  const floorLimitExceeded =
    (input.buildingType === 'brick_slab' || input.buildingType === 'tin_semi') &&
    input.floors > 2;

  const effectiveFloors =
    input.buildingType === 'brick_slab' || input.buildingType === 'tin_semi'
      ? Math.min(input.floors, 2)
      : input.floors;

  // 1. Land & Setback Calculation
  let landLengthFt = toFeet(input.landLength, unit);
  let landWidthFt = toFeet(input.landWidth, unit);
  let landAreaSqFt = landLengthFt * landWidthFt;

  if (
    input.inputMode === 'land_area' &&
    input.landShape === 'irregular' &&
    input.sideNorth &&
    input.sideSouth &&
    input.sideEast &&
    input.sideWest
  ) {
    const n = toFeet(input.sideNorth, unit);
    const s = toFeet(input.sideSouth, unit);
    const e = toFeet(input.sideEast, unit);
    const w = toFeet(input.sideWest, unit);
    const diag = input.diagonal
      ? toFeet(input.diagonal, unit)
      : Math.sqrt(n * n + e * e);
    const irregularArea = triangleArea(n, e, diag) + triangleArea(s, w, diag);
    if (irregularArea > 0) {
      landAreaSqFt = irregularArea;
      landLengthFt = (n + s) / 2;
      landWidthFt = (e + w) / 2;
    }
  }

  const defaultSetbacks =
    input.areaZone === 'rajuk_city'
      ? { front: 5.5, back: 3, side: 3.5 }
      : input.areaZone === 'pourashava'
        ? { front: 4, back: 2.5, side: 2.5 }
        : { front: 3, back: 2, side: 2 };

  const frontFt =
    input.farRule === 'full_land'
      ? 0
      : (input.frontSetbackFt ?? defaultSetbacks.front);
  const backFt =
    input.farRule === 'full_land'
      ? 0
      : (input.backSetbackFt ?? defaultSetbacks.back);
  const sideFt =
    input.farRule === 'full_land'
      ? 0
      : (input.sideSetbackFt ?? defaultSetbacks.side);

  let perFloorAreaSqFt = 966;

  if (input.inputMode === 'house_area' && input.houseAreaSqFt) {
    perFloorAreaSqFt = Math.round(input.houseAreaSqFt);
    landLengthFt = Math.sqrt(perFloorAreaSqFt * 1.25);
    landWidthFt = perFloorAreaSqFt / landLengthFt;
    landAreaSqFt = perFloorAreaSqFt;
  } else if (input.inputMode === 'dxf' && input.dxfAreaSqFt) {
    perFloorAreaSqFt = Math.round(input.dxfAreaSqFt);
  } else if (input.inputMode === 'rooms') {
    const estFlats = input.flatsPerFloor === 'auto' ? 1 : input.flatsPerFloor;
    const estBeds = input.bedroomsPerUnit ?? 2;
    const estToilets = input.toiletsPerUnit ?? 2;
    const estKitchen = input.kitchenPerUnit ?? 1;
    const estDraw = input.drawingDiningPerUnit ?? 1;
    const estVer = input.verandaPerUnit ?? 1;
    const perUnitSqFt =
      estBeds * 145 +
      estToilets * 42 +
      estDraw * 220 +
      estKitchen * 80 +
      estVer * 35 +
      110;
    perFloorAreaSqFt = Math.round(perUnitSqFt * estFlats);
  } else {
    // land_area mode
    const buildableL = Math.max(10, landLengthFt - frontFt - backFt);
    const buildableW = Math.max(10, landWidthFt - sideFt * 2);
    perFloorAreaSqFt = Math.round(buildableL * buildableW);
  }

  const totalBuiltUpAreaSqFt = perFloorAreaSqFt * effectiveFloors;

  // 2. Auto Rooms & Columns
  const effectiveFlatsPerFloor =
    input.flatsPerFloor === 'auto'
      ? perFloorAreaSqFt >= 1_450
        ? 2
        : 1
      : input.flatsPerFloor;

  const perUnitArea = perFloorAreaSqFt / effectiveFlatsPerFloor;
  const bedroomsPerUnit =
    input.bedroomsPerUnit ?? (perUnitArea >= 900 ? 3 : 2);
  const toiletsPerUnit =
    input.toiletsPerUnit ?? Math.max(1, bedroomsPerUnit);
  const drawingDiningPerUnit = input.drawingDiningPerUnit ?? 1;
  const kitchenPerUnit = input.kitchenPerUnit ?? 1;
  const verandaPerUnit =
    input.verandaPerUnit ?? (perUnitArea >= 700 ? 1 : 0);

  const autoColumns =
    input.buildingType === 'rcc'
      ? Math.max(6, Math.round(perFloorAreaSqFt / 80))
      : 0;
  const totalColumns = input.columnCountOverride ?? autoColumns;

  const hasParkingGroundFloor =
    input.buildingType === 'rcc' && effectiveFloors >= 5;

  // 3. Rates & Multipliers
  const qualityMult =
    input.quality === 'economy'
      ? 0.86
      : input.quality === 'premium'
        ? 1.28
        : 1.0;

  const cementRate = input.cementPerBag ?? DEFAULT_MATERIAL_RATES.cementPerBag;
  const rodRate = input.rodPerKg ?? DEFAULT_MATERIAL_RATES.rodPerKg;
  const brickRate = input.brickPerPiece ?? DEFAULT_MATERIAL_RATES.brickPerPiece;
  const sylhetSandRate =
    input.sylhetSandPerCft ?? DEFAULT_MATERIAL_RATES.sylhetSandPerCft;
  const localSandRate =
    input.localSandPerCft ?? DEFAULT_MATERIAL_RATES.localSandPerCft;
  const khoaRate =
    input.stoneKhoaPerCft ?? DEFAULT_MATERIAL_RATES.stoneKhoaPerCft;
  const floorTilesRate =
    input.floorTilesPerSqFt ??
    Math.round(DEFAULT_MATERIAL_RATES.floorTilesPerSqFt * qualityMult);
  const wallTilesRate =
    input.wallTilesPerSqFt ??
    Math.round(DEFAULT_MATERIAL_RATES.wallTilesPerSqFt * qualityMult);
  const paintRate =
    input.paintPerSqFt ??
    Math.round(DEFAULT_MATERIAL_RATES.paintPerSqFt * qualityMult);

  const mainDoorRate =
    input.mainDoor ?? Math.round(DEFAULT_MATERIAL_RATES.mainDoor * qualityMult);
  const roomDoorRate =
    input.roomDoor ?? Math.round(DEFAULT_MATERIAL_RATES.roomDoor * qualityMult);
  const toiletDoorRate =
    input.toiletDoor ??
    Math.round(DEFAULT_MATERIAL_RATES.toiletDoor * qualityMult);
  const thaiWindowRate =
    input.thaiWindowPerSqFt ??
    Math.round(DEFAULT_MATERIAL_RATES.thaiWindowPerSqFt * qualityMult);
  const grillRate =
    input.grillPerSqFt ?? DEFAULT_MATERIAL_RATES.grillPerSqFt;
  const sanitaryRate =
    input.sanitaryPerToilet ??
    Math.round(DEFAULT_MATERIAL_RATES.sanitaryPerToilet * qualityMult);
  const shutteringRate =
    input.shutteringPerSqFt ?? DEFAULT_MATERIAL_RATES.shutteringPerSqFt;

  // 4. Material Quantities
  const slabMultiplier = input.withRoofSlab ? 1 : 0.45;
  const buildingTypeStructFactor =
    input.buildingType === 'rcc'
      ? 1.0
      : input.buildingType === 'brick_slab'
        ? 0.72
        : 0.35;

  const cementBags = Math.round(
    totalBuiltUpAreaSqFt * 0.42 * buildingTypeStructFactor * slabMultiplier,
  );
  const rodKg =
    input.buildingType === 'tin_semi'
      ? Math.round(totalBuiltUpAreaSqFt * 0.6)
      : Math.round(
          totalBuiltUpAreaSqFt *
            (input.buildingType === 'rcc' ? 4.2 : 2.1) *
            slabMultiplier,
        );
  const bricksPcs =
    input.buildingType === 'tin_semi'
      ? Math.round(totalBuiltUpAreaSqFt * 6)
      : Math.round(totalBuiltUpAreaSqFt * 14);
  const sylhetSandCft = Math.round(
    totalBuiltUpAreaSqFt * 0.75 * buildingTypeStructFactor,
  );
  const localSandCft = Math.round(totalBuiltUpAreaSqFt * 1.15);
  const khoaCft = Math.round(
    totalBuiltUpAreaSqFt * 1.1 * buildingTypeStructFactor * slabMultiplier,
  );

  const totalToilets = toiletsPerUnit * effectiveFlatsPerFloor * effectiveFloors;
  const totalBedrooms =
    bedroomsPerUnit * effectiveFlatsPerFloor * effectiveFloors;
  const totalMainDoors = effectiveFlatsPerFloor * effectiveFloors;
  const totalRoomDoors =
    (bedroomsPerUnit + (kitchenPerUnit > 0 ? 1 : 0)) *
    effectiveFlatsPerFloor *
    effectiveFloors;
  const totalToiletDoors = totalToilets;

  const floorTilesSqFt = Math.round(
    totalBuiltUpAreaSqFt * (input.buildingType === 'tin_semi' ? 0.45 : 0.82),
  );
  const wallTilesSqFt = Math.round(totalToilets * 115 + totalMainDoors * 40);
  const paintSqFt = Math.round(
    totalBuiltUpAreaSqFt * (input.buildingType === 'tin_semi' ? 1.2 : 2.6),
  );
  const windowSqFt = Math.round(
    (totalBedrooms * 24 + totalMainDoors * 30) *
      ((100 - (input.openingPercent ?? 5)) / 95),
  );
  const grillSqFt = windowSqFt;

  const materials: MaterialBoqItem[] = [
    {
      id: 'cement',
      nameBn: 'সিমেন্ট',
      nameEn: 'Cement',
      quantity: cementBags,
      unitBn: 'ব্যাগ',
      unitEn: 'Bags',
      rate: cementRate,
      amount: cementBags * cementRate,
    },
    {
      id: 'rod',
      nameBn: 'রড (MS Bar)',
      nameEn: 'Reinforcement Steel (Rod)',
      quantity: rodKg,
      unitBn: 'কেজি',
      unitEn: 'Kg',
      rate: rodRate,
      amount: rodKg * rodRate,
    },
    {
      id: 'brick',
      nameBn: 'ইট (১ম শ্রেণি)',
      nameEn: 'First Class Bricks',
      quantity: bricksPcs,
      unitBn: 'পিস',
      unitEn: 'Pcs',
      rate: brickRate,
      amount: bricksPcs * brickRate,
    },
    {
      id: 'sylhet_sand',
      nameBn: 'সিলেট বালু',
      nameEn: 'Sylhet Sand',
      quantity: sylhetSandCft,
      unitBn: 'CFT',
      unitEn: 'CFT',
      rate: sylhetSandRate,
      amount: sylhetSandCft * sylhetSandRate,
    },
    {
      id: 'local_sand',
      nameBn: 'লোকাল বালু',
      nameEn: 'Local Sand',
      quantity: localSandCft,
      unitBn: 'CFT',
      unitEn: 'CFT',
      rate: localSandRate,
      amount: localSandCft * localSandRate,
    },
    {
      id: 'khoa',
      nameBn: 'পাথর / ইটের খোয়া',
      nameEn: 'Stone / Brick Chips',
      quantity: khoaCft,
      unitBn: 'CFT',
      unitEn: 'CFT',
      rate: khoaRate,
      amount: khoaCft * khoaRate,
    },
    {
      id: 'floor_tiles',
      nameBn: 'মেঝের টাইলস',
      nameEn: 'Floor Tiles',
      quantity: floorTilesSqFt,
      unitBn: 'sft',
      unitEn: 'sft',
      rate: floorTilesRate,
      amount: floorTilesSqFt * floorTilesRate,
    },
    {
      id: 'wall_tiles',
      nameBn: 'দেয়ালের টাইলস',
      nameEn: 'Wall Tiles',
      quantity: wallTilesSqFt,
      unitBn: 'sft',
      unitEn: 'sft',
      rate: wallTilesRate,
      amount: wallTilesSqFt * wallTilesRate,
    },
    {
      id: 'paint',
      nameBn: 'রং (মালামাল ও মজুরি)',
      nameEn: 'Paint (Material + Labor)',
      quantity: paintSqFt,
      unitBn: 'sft',
      unitEn: 'sft',
      rate: paintRate,
      amount: paintSqFt * paintRate,
    },
  ];

  // 5. Stage Costs
  const civilLaborRate =
    input.civilLaborPerSqFt ??
    Math.round(
      (input.buildingType === 'rcc'
        ? 290
        : input.buildingType === 'brick_slab'
          ? 220
          : 130) * qualityMult,
    );
  const civilLaborCost = totalBuiltUpAreaSqFt * civilLaborRate;
  const shutteringCost = input.withRoofSlab
    ? Math.round(totalBuiltUpAreaSqFt * shutteringRate * buildingTypeStructFactor)
    : 0;

  const foundationCost = Math.round(
    (cementBags * 0.25 * cementRate +
      rodKg * 0.28 * rodRate +
      khoaCft * 0.35 * khoaRate +
      localSandCft * 0.35 * localSandRate +
      civilLaborCost * 0.22) *
      (input.buildingType === 'tin_semi' ? 0.5 : 1),
  );

  const structureCost = Math.round(
    cementBags * 0.4 * cementRate +
      rodKg * 0.72 * rodRate +
      khoaCft * 0.65 * khoaRate +
      sylhetSandCft * 0.5 * sylhetSandRate +
      shutteringCost +
      civilLaborCost * 0.42,
  );

  const masonryPlasterCost = Math.round(
    bricksPcs * brickRate +
      cementBags * 0.35 * cementRate +
      sylhetSandCft * 0.5 * sylhetSandRate +
      localSandCft * 0.65 * localSandRate +
      civilLaborCost * 0.36,
  );

  const doorsWindowsCost = Math.round(
    totalMainDoors * mainDoorRate +
      totalRoomDoors * roomDoorRate +
      totalToiletDoors * toiletDoorRate +
      windowSqFt * thaiWindowRate +
      grillSqFt * grillRate,
  );

  const tilesFinishingCost = Math.round(
    floorTilesSqFt * floorTilesRate +
      wallTilesSqFt * wallTilesRate +
      (hasParkingGroundFloor
        ? perFloorAreaSqFt *
          (input.parkingTilesPerSqFt ??
            DEFAULT_MATERIAL_RATES.parkingTilesPerSqFt)
        : 0),
  );

  const electricMatRate = input.electricMaterialPerSqFt ?? Math.round(135 * qualityMult);
  const electricLabRate = input.electricLaborPerSqFt ?? Math.round(electricMatRate * 0.35);
  const electricalCost = input.includeElectrical
    ? totalBuiltUpAreaSqFt * (electricMatRate + electricLabRate)
    : 0;

  const plumbingMatRate = input.plumbingMaterialPerSqFt ?? Math.round(110 * qualityMult);
  const plumbingLabRate = input.plumbingLaborPerSqFt ?? Math.round(plumbingMatRate * 0.4);
  const plumbingCost = input.includePlumbing
    ? totalBuiltUpAreaSqFt * (plumbingMatRate + plumbingLabRate) +
      totalToilets * sanitaryRate
    : 0;

  const paintCost = paintSqFt * paintRate;

  const tankCost = input.includeSepticAndTank
    ? Math.round(
        (input.tankSepticBase ?? DEFAULT_MATERIAL_RATES.tankSepticBase) *
          (1 + (effectiveFloors - 1) * 0.12),
      )
    : 0;

  const boundaryCost = input.includeBoundaryWall
    ? Math.round((landLengthFt + landWidthFt) * 2 * 1_650 + 45_000)
    : 0;

  const liftCost =
    effectiveFloors >= 6
      ? (input.liftPerUnit ?? DEFAULT_MATERIAL_RATES.liftPerUnit)
      : 0;

  const tubewellCost = input.includeTubewellPower ? 145_000 : 0;
  const outsideCost = input.includeOutsideWork
    ? Math.round(perFloorAreaSqFt * 95)
    : 0;

  const subtotal =
    foundationCost +
    structureCost +
    masonryPlasterCost +
    doorsWindowsCost +
    tilesFinishingCost +
    electricalCost +
    plumbingCost +
    paintCost +
    tankCost +
    boundaryCost +
    liftCost +
    tubewellCost +
    outsideCost;

  const designAndUnexpectedCost = input.includeDesignFee
    ? Math.round(subtotal * ((input.unexpectedPercent ?? 5) / 100) + 45_000)
    : Math.round(subtotal * ((input.unexpectedPercent ?? 0) / 100));

  const totalCost = Math.round(subtotal + designAndUnexpectedCost);

  const rawStages: Array<Omit<CostStage, 'percent'>> = [
    {
      id: 'foundation',
      titleBn: '১. ফাউন্ডেশন ও মাটি কাটা',
      titleEn: '1. Foundation & Excavation',
      amount: foundationCost,
    },
    {
      id: 'structure',
      titleBn: '২. কলাম, বিম ও ছাদ (স্ট্রাকচার)',
      titleEn: '2. Column, Beam & Roof Slab',
      amount: structureCost,
    },
    {
      id: 'masonry',
      titleBn: '৩. ইটের গাঁথুনি ও প্লাস্টার',
      titleEn: '3. Brick Masonry & Plaster',
      amount: masonryPlasterCost,
    },
    {
      id: 'doors_windows',
      titleBn: '৪. দরজা, জানালা ও গ্রিল',
      titleEn: '4. Doors, Windows & Grills',
      amount: doorsWindowsCost,
    },
    {
      id: 'tiles',
      titleBn: '৫. টাইলস ও ফ্লোর ফিনিশিং',
      titleEn: '5. Tiles & Floor Finishing',
      amount: tilesFinishingCost,
    },
    {
      id: 'electrical',
      titleBn: '৬. ইলেকট্রিক ওয়্যারিং ও ফিটিংস',
      titleEn: '6. Electrical Wiring & Fittings',
      amount: electricalCost,
    },
    {
      id: 'plumbing',
      titleBn: '৭. প্লাম্বিং ও স্যানিটারি',
      titleEn: '7. Plumbing & Sanitary',
      amount: plumbingCost,
    },
    {
      id: 'paint',
      titleBn: '৮. রং ও ফাইনাল ফিনিশিং',
      titleEn: '8. Painting & Final Finishing',
      amount: paintCost,
    },
  ];

  if (tankCost > 0) {
    rawStages.push({
      id: 'tank_septic',
      titleBn: '৯. পানির ট্যাংক ও সেপটিক ট্যাংক',
      titleEn: '9. Water Tank & Septic Tank',
      amount: tankCost,
    });
  }
  if (boundaryCost > 0) {
    rawStages.push({
      id: 'boundary',
      titleBn: '১০. বাউন্ডারি ওয়াল ও মেইন গেট',
      titleEn: '10. Boundary Wall & Gate',
      amount: boundaryCost,
    });
  }
  if (liftCost + tubewellCost + outsideCost + designAndUnexpectedCost > 0) {
    rawStages.push({
      id: 'extras',
      titleBn: '১১. অতিরিক্ত, নকশা ও অপ্রত্যাশিত খরচ',
      titleEn: '11. Extras, Design & Contingency',
      amount:
        liftCost + tubewellCost + outsideCost + designAndUnexpectedCost,
    });
  }

  const stages: CostStage[] = rawStages
    .filter((s) => s.amount > 0)
    .map((s) => ({
      ...s,
      percent: totalCost > 0 ? Math.round((s.amount / totalCost) * 100) : 0,
    }));

  const installments: InstallmentStage[] = [
    {
      step: 1,
      titleBn: 'শুরু ও ফাউন্ডেশন ধাপ',
      titleEn: 'Mobilization & Foundation',
      percent: 15,
      amount: Math.round(totalCost * 0.15),
    },
    {
      step: 2,
      titleBn: 'কলাম, বিম ও ছাদ ঢালাই',
      titleEn: 'Structure & Roof Casting',
      percent: 30,
      amount: Math.round(totalCost * 0.3),
    },
    {
      step: 3,
      titleBn: 'গাঁথুনি, প্লাস্টার ও চৌকাঠ',
      titleEn: 'Masonry, Plaster & Frames',
      percent: 20,
      amount: Math.round(totalCost * 0.2),
    },
    {
      step: 4,
      titleBn: 'টাইলস, ইলেকট্রিক ও প্লাম্বিং',
      titleEn: 'Tiles, Electrical & Plumbing',
      percent: 25,
      amount: Math.round(totalCost * 0.25),
    },
    {
      step: 5,
      titleBn: 'রং, ফিটিংস ও হ্যান্ডওভার',
      titleEn: 'Paint, Fixtures & Handover',
      percent: 10,
      amount: Math.round(totalCost * 0.1),
    },
  ];

  return {
    buildingType: input.buildingType,
    floors: effectiveFloors,
    floorLimitExceeded,
    hasParkingGroundFloor,
    landLengthFt: Math.round(landLengthFt * 10) / 10,
    landWidthFt: Math.round(landWidthFt * 10) / 10,
    landAreaSqFt: Math.round(landAreaSqFt),
    setbacks: {
      frontFt,
      backFt,
      sideFt,
    },
    perFloorAreaSqFt,
    totalBuiltUpAreaSqFt,
    effectiveFlatsPerFloor,
    rooms: {
      bedroomsPerUnit,
      toiletsPerUnit,
      drawingDiningPerUnit,
      kitchenPerUnit,
      verandaPerUnit,
      totalColumns,
    },
    totalCost,
    costPerSqFt:
      totalBuiltUpAreaSqFt > 0
        ? Math.round(totalCost / totalBuiltUpAreaSqFt)
        : 0,
    costInLakhs: Math.round((totalCost / 100_000) * 100) / 100,
    stages,
    materials,
    installments,
  };
}
