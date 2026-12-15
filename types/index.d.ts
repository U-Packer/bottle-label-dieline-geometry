export interface WrapAroundInput {
  /** Cylindrical bottle outer diameter in millimeters (> 0). */
  bottleDiameterMm: number;
  /** Label height in millimeters (> 0). */
  labelHeightMm: number;
  /** Overlap seam allowance in millimeters (>= 0, default 12). */
  overlapMm?: number;
  /** Print bleed outside trim line in millimeters (>= 0, default 2). */
  bleedMm?: number;
  /** Safe artwork margin inside trim line in millimeters (>= 0, default 3). */
  safeMarginMm?: number;
  /** Optional title printed on SVG die-line header. */
  title?: string;
}

export interface WrapAroundResult {
  bottleDiameterMm: number;
  circumferenceMm: number;
  overlapMm: number;
  cutLengthMm: number;
  labelHeightMm: number;
  visiblePanelWidthMm: number;
  bleedMm: number;
  bleedWidthMm: number;
  bleedHeightMm: number;
  safeMarginMm: number;
  safeWidthMm: number;
  safeHeightMm: number;
  labelAreaCm2: number;
}

export interface FrontBackInput {
  /** Cylindrical bottle outer diameter in millimeters (> 0). */
  bottleDiameterMm: number;
  /** Front label width in millimeters (> 0). */
  frontWidthMm: number;
  /** Back label width in millimeters (> 0, defaults to frontWidthMm). */
  backWidthMm?: number;
  /** Label height in millimeters (> 0). */
  labelHeightMm: number;
  /** Print bleed outside trim line in millimeters (>= 0, default 2). */
  bleedMm?: number;
  /** Safe artwork margin inside trim line in millimeters (>= 0, default 3). */
  safeMarginMm?: number;
  /** Optional title printed on SVG die-line header. */
  title?: string;
}

export interface FrontBackResult {
  bottleDiameterMm: number;
  circumferenceMm: number;
  frontWidthMm: number;
  backWidthMm: number;
  labelHeightMm: number;
  frontCoverageDeg: number;
  backCoverageDeg: number;
  remainingSideGapEachMm: number;
  bleedMm: number;
  safeMarginMm: number;
  frontBleedWidthMm: number;
  backBleedWidthMm: number;
  bleedHeightMm: number;
}

export interface LineSpeedInput {
  /** Production speed in bottles per hour (> 0). */
  bph: number;
  /** Container diameter or length along travel direction in millimeters (> 0). */
  bottleDiameterMm: number;
  /** Center-to-center spacing gap between consecutive bottles in millimeters (>= 0, default 10). */
  bottleGapMm?: number;
  /** Single label cut length in millimeters (> 0, optional for web speed). */
  labelLengthMm?: number;
  /** Gap between labels on web in millimeters (>= 0, default 3). */
  webGapMm?: number;
  /** Daily operating hours (> 0, default 16). */
  hoursPerDay?: number;
  /** Annual operating days (> 0, default 300). */
  daysPerYear?: number;
}

export interface LineSpeedResult {
  bph: number;
  bpm: number;
  bps: number;
  pitchMm: number;
  conveyorSpeedMPerMin: number;
  conveyorSpeedMPerSec: number;
  labelWebSpeedMPerMin: number | null;
  dailyBottles: number;
  annualBottles: number;
}

export interface LabelRollInput {
  /** Outer diameter of the label roll in millimeters (> coreOuterDiameterMm). */
  rollOuterDiameterMm: number;
  /** Outer diameter of the cardboard/plastic core in millimeters (> 0, e.g., 76 or 84). */
  coreOuterDiameterMm: number;
  /** Total web thickness (film or face + liner) in micrometers (> 0). */
  webThicknessUm: number;
  /** Single label length along web in millimeters (> 0). */
  labelLengthMm: number;
  /** Gap between consecutive labels on web in millimeters (>= 0, default 0 for roll-fed OPP). */
  webGapMm?: number;
  /** Optional running speed in bottles per minute (> 0) for theoretical runtime. */
  bpm?: number;
}

export interface LabelRollResult {
  rollOuterDiameterMm: number;
  coreOuterDiameterMm: number;
  webThicknessUm: number;
  rollLengthM: number;
  pitchOnWebMm: number;
  estimatedLabelsPerRoll: number;
  theoreticalRuntimeMin: number | null;
}

export function wrapAroundGeometry(input: WrapAroundInput): WrapAroundResult;
export function frontBackGeometry(input: FrontBackInput): FrontBackResult;
export function lineSpeedKinematics(input: LineSpeedInput): LineSpeedResult;
export function labelRollGeometry(input: LabelRollInput): LabelRollResult;
export function generateWrapAroundSvg(input: WrapAroundInput): string;
export function generateFrontBackSvg(input: FrontBackInput): string;
