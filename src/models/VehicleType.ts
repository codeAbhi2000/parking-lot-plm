/**
 * Enum representing different types of vehicles
 * 
 * DESIGN PRINCIPLE: TYPE SAFETY & ENUMS
 * ===================================
 * 
 * WHY ENUMS?
 * - Prevents magic strings (e.g., using "CAR" string everywhere)
 * - Provides compile-time safety (can't pass invalid vehicle type)
 * - Centralizes the definition of types (Single Source of Truth)
 * 
 * OPEN/CLOSED PRINCIPLE:
 * - Easy to add new vehicle types (e.g., TRUCK, VAN) by just adding to Enum
 * - Existing logic creates compilation errors if it doesn't handle new cases
 *   (forcing you to handle the new case, which prevents bugs)
 */
export enum VehicleType {
  MOTORCYCLE = 'MOTORCYCLE',
  CAR = 'CAR',
  BUS = 'BUS'
}

/**
 * Enum representing different types of parking spots
 */
export enum SpotType {
  COMPACT = 'COMPACT',    // For motorcycles
  MEDIUM = 'MEDIUM',      // For cars
  LARGE = 'LARGE'         // For buses
}

/**
 * Mapping of vehicle types to their required spot types
 */
export const VEHICLE_TO_SPOT_MAP: Record<VehicleType, SpotType> = {
  [VehicleType.MOTORCYCLE]: SpotType.COMPACT,
  [VehicleType.CAR]: SpotType.MEDIUM,
  [VehicleType.BUS]: SpotType.LARGE
};

/**
 * Spot type hierarchy - larger spots can accommodate smaller vehicles
 */
export const SPOT_TYPE_HIERARCHY: Record<SpotType, SpotType[]> = {
  [SpotType.COMPACT]: [SpotType.COMPACT],
  [SpotType.MEDIUM]: [SpotType.MEDIUM, SpotType.COMPACT],
  [SpotType.LARGE]: [SpotType.LARGE, SpotType.MEDIUM, SpotType.COMPACT]
};
