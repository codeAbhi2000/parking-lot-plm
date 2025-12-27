import { ParkingLot } from '../models/ParkingLot';
import { ParkingFloor } from '../models/ParkingFloor';
import { ParkingSpot } from '../models/ParkingSpot';
import { SpotType } from '../models/VehicleType';
import { ParkingLotConfiguration, DEFAULT_CONFIG } from '../config/ParkingLotConfig';
import { v4 as uuidv4 } from 'uuid';

/**
 * DESIGN PATTERN: FACTORY PATTERN
 * =================================
 * 
 * Utility class to initialize a parking lot with configuration
 * 
 * WHY FACTORY PATTERN?
 * - Encapsulates complex object creation logic
 * - Separates object construction from business logic
 * - Provides a simple interface to create fully configured parking lot
 * - Hides the complexity of creating floors, spots, and their relationships
 * 
 * BENEFITS:
 * - Client code doesn't need to know how to build a parking lot
 * - Easy to change initialization logic without affecting clients
 * - Centralized configuration management
 * 
 * DESIGN PRINCIPLES:
 * - SINGLE RESPONSIBILITY: Only responsible for parking lot creation
 * - OPEN/CLOSED: Can extend with different initialization strategies
 */
export class ParkingLotInitializer {
  /**
   * FACTORY METHOD: Creates and initializes a fully configured parking lot
   * 
   * Initializes a parking lot with the given configuration
   * @param config - Configuration for the parking lot
   * @returns Initialized parking lot instance
   * 
   * WHAT IT DOES:
   * 1. Creates parking lot instance
   * 2. Creates multiple floors
   * 3. Creates spots of different types on each floor
   * 4. Assigns unique IDs to each spot
   * 5. Returns fully configured parking lot ready to use
   */
  public static initialize(config: ParkingLotConfiguration = DEFAULT_CONFIG): ParkingLot {
    // Reset any existing instance
    ParkingLot.resetInstance();
    
    const parkingLot = ParkingLot.getInstance(config.name);

    // Create floors
    for (let floorNum = 1; floorNum <= config.numberOfFloors; floorNum++) {
      const floor = new ParkingFloor(floorNum);
      
      let spotNumber = 1;

      // Add compact spots
      for (let i = 0; i < config.spotsPerFloor[SpotType.COMPACT]; i++) {
        const spotId = `F${floorNum}-S${spotNumber}`;
        const spot = new ParkingSpot(spotId, spotNumber, floorNum, SpotType.COMPACT);
        floor.addParkingSpot(spot);
        spotNumber++;
      }

      // Add medium spots
      for (let i = 0; i < config.spotsPerFloor[SpotType.MEDIUM]; i++) {
        const spotId = `F${floorNum}-S${spotNumber}`;
        const spot = new ParkingSpot(spotId, spotNumber, floorNum, SpotType.MEDIUM);
        floor.addParkingSpot(spot);
        spotNumber++;
      }

      // Add large spots
      for (let i = 0; i < config.spotsPerFloor[SpotType.LARGE]; i++) {
        const spotId = `F${floorNum}-S${spotNumber}`;
        const spot = new ParkingSpot(spotId, spotNumber, floorNum, SpotType.LARGE);
        floor.addParkingSpot(spot);
        spotNumber++;
      }

      parkingLot.addFloor(floor);
    }

    console.log(`🏢 Parking Lot "${config.name}" initialized successfully!`);
    console.log(`   Floors: ${config.numberOfFloors}`);
    console.log(`   Spots per floor: ${config.spotsPerFloor[SpotType.COMPACT]} Compact, ${config.spotsPerFloor[SpotType.MEDIUM]} Medium, ${config.spotsPerFloor[SpotType.LARGE]} Large`);
    console.log(`   Total capacity: ${(config.spotsPerFloor[SpotType.COMPACT] + config.spotsPerFloor[SpotType.MEDIUM] + config.spotsPerFloor[SpotType.LARGE]) * config.numberOfFloors} spots\n`);

    return parkingLot;
  }
}
