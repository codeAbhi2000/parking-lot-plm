import { SpotType } from '../models/VehicleType';

/**
 * DESIGN PATTERN: CONFIGURATION OBJECT
 * ==================================
 * 
 * Configuration for parking lot initialization
 * 
 * WHY SEPARATE CONFIGURATION?
 * - SEPARATION OF CONCERNS: Code logic is separate from configuration data
 * - OPEN/CLOSED PRINCIPLE: Can change behavior (number of floors/spots)
 *   without modifying the source code of the classes
 * - FLEXIBILITY: Different environments (dev, prod, test) can have different configs
 */
export interface ParkingLotConfiguration {
  name: string;
  numberOfFloors: number;
  spotsPerFloor: {
    [SpotType.COMPACT]: number;
    [SpotType.MEDIUM]: number;
    [SpotType.LARGE]: number;
  };
}

/**
 * Default parking lot configuration
 * 
 * Acts as a Fallback or Default Strategy
 */
export const DEFAULT_CONFIG: ParkingLotConfiguration = {
  name: 'Smart Parking Lot',
  numberOfFloors: 3,
  spotsPerFloor: {
    [SpotType.COMPACT]: 10,  // 10 compact spots per floor
    [SpotType.MEDIUM]: 15,   // 15 medium spots per floor
    [SpotType.LARGE]: 5      // 5 large spots per floor
  }
};
