/**
 * DESIGN PATTERN: FACADE / BARREL PATTERN
 * ======================================
 * 
 * This file acts as a public API entry point for the module.
 * 
 * WHY DO THIS?
 * 1. SIMPLIFIED IMPORT: Clients can import everything from one place ('./index')
 * 2. ENCAPSULATION: We can choose what to export and what to hide (internal helpers)
 * 3. ABSTRACTION: Decouples the internal folder structure from the external API
 *    (we can move files around internally without breaking client code)
 */
export { Vehicle } from './models/Vehicle';
export { ParkingSpot } from './models/ParkingSpot';
export { ParkingTicket, TicketStatus } from './models/ParkingTicket';
export { ParkingFloor } from './models/ParkingFloor';
export { ParkingLot } from './models/ParkingLot';
export { VehicleType, SpotType, VEHICLE_TO_SPOT_MAP, SPOT_TYPE_HIERARCHY } from './models/VehicleType';

export { FeeCalculationService, FeeCalculationStrategy, HourlyRateFeeStrategy } from './services/FeeCalculationService';
export { ParkingService } from './services/ParkingService';

export { ParkingLotConfiguration, DEFAULT_CONFIG } from './config/ParkingLotConfig';
export { ParkingLotInitializer } from './utils/ParkingLotInitializer';
