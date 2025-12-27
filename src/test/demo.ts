import { ParkingLotInitializer } from '../utils/ParkingLotInitializer';
import { ParkingService } from '../services/ParkingService';
import { VehicleType } from '../models/VehicleType';
import { DEFAULT_CONFIG } from '../config/ParkingLotConfig';

/**
 * Demo application showcasing the parking lot system
 */
async function runDemo() {
  console.log('='.repeat(60));
  console.log('🚗 SMART PARKING LOT SYSTEM - DEMO');
  console.log('='.repeat(60));
  console.log();

  // Initialize parking lot
  const parkingLot = ParkingLotInitializer.initialize(DEFAULT_CONFIG);
  const parkingService = new ParkingService(parkingLot);

  // Display initial status
  console.log('📊 Initial Status:');
  const initialStatus = parkingService.getParkingLotStatus();
  console.log(`   Available Spots - Compact: ${initialStatus.availableSpots.compact}, Medium: ${initialStatus.availableSpots.medium}, Large: ${initialStatus.availableSpots.large}`);
  console.log();

  // Scenario 1: Park multiple vehicles
  console.log('📍 SCENARIO 1: Parking Multiple Vehicles');
  console.log('-'.repeat(60));
  
  const ticket1 = await parkingService.parkVehicle('MH-01-AB-1234', VehicleType.CAR);
  console.log();
  
  const ticket2 = await parkingService.parkVehicle('MH-02-CD-5678', VehicleType.MOTORCYCLE);
  console.log();
  
  const ticket3 = await parkingService.parkVehicle('MH-03-EF-9012', VehicleType.BUS);
  console.log();

  const ticket4 = await parkingService.parkVehicle('KA-04-GH-3456', VehicleType.CAR);
  console.log();

  // Display current status
  console.log('📊 Current Status After Parking:');
  const currentStatus = parkingService.getParkingLotStatus();
  console.log(`   Active Tickets: ${currentStatus.activeTickets}`);
  console.log(`   Available Spots - Compact: ${currentStatus.availableSpots.compact}, Medium: ${currentStatus.availableSpots.medium}, Large: ${currentStatus.availableSpots.large}`);
  console.log();

  // Scenario 2: Simulate time passing and unpark vehicles
  console.log('📍 SCENARIO 2: Vehicle Exit and Fee Calculation');
  console.log('-'.repeat(60));
  
  // Simulate 2 hours parking for first vehicle
  if (ticket1) {
    // Manually set entry time to 2 hours ago for demo
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    (ticket1 as any).entryTime = twoHoursAgo;
    
    await parkingService.unparkVehicle(ticket1.getTicketId());
    console.log();
  }

  // Simulate 1 hour parking for motorcycle
  if (ticket2) {
    const oneHourAgo = new Date(Date.now() - 1 * 60 * 60 * 1000);
    (ticket2 as any).entryTime = oneHourAgo;
    
    await parkingService.unparkVehicle(ticket2.getTicketId());
    console.log();
  }

  // Scenario 3: Test concurrent operations
  console.log('📍 SCENARIO 3: Concurrent Vehicle Parking');
  console.log('-'.repeat(60));
  console.log('Simulating multiple vehicles arriving simultaneously...');
  console.log();

  const concurrentPromises = [
    parkingService.parkVehicle('DL-01-XY-1111', VehicleType.CAR),
    parkingService.parkVehicle('DL-02-XY-2222', VehicleType.MOTORCYCLE),
    parkingService.parkVehicle('DL-03-XY-3333', VehicleType.CAR),
    parkingService.parkVehicle('DL-04-XY-4444', VehicleType.MOTORCYCLE),
  ];

  await Promise.all(concurrentPromises);
  console.log();

  // Scenario 4: Test parking lot full scenario
  console.log('📍 SCENARIO 4: Edge Cases');
  console.log('-'.repeat(60));
  
  // Try to park already parked vehicle
  console.log('Attempting to park an already parked vehicle...');
  await parkingService.parkVehicle('MH-03-EF-9012', VehicleType.BUS);
  console.log();

  // Display final status
  console.log('📊 Final Status:');
  const finalStatus = parkingService.getParkingLotStatus();
  console.log(`   Total Floors: ${finalStatus.totalFloors}`);
  console.log(`   Active Tickets: ${finalStatus.activeTickets}`);
  console.log(`   Available Spots - Compact: ${finalStatus.availableSpots.compact}, Medium: ${finalStatus.availableSpots.medium}, Large: ${finalStatus.availableSpots.large}`);
  console.log();

  // Display pricing information
  console.log('💰 Pricing Information:');
  console.log('-'.repeat(60));
  const feeService = parkingService.getFeeCalculationService();
  const strategy = feeService.getStrategy() as any;
  console.log(`   Motorcycle: $${strategy.getRate(VehicleType.MOTORCYCLE)}/hour`);
  console.log(`   Car: $${strategy.getRate(VehicleType.CAR)}/hour`);
  console.log(`   Bus: $${strategy.getRate(VehicleType.BUS)}/hour`);
  console.log();

  console.log('='.repeat(60));
  console.log('✅ DEMO COMPLETED SUCCESSFULLY');
  console.log('='.repeat(60));
}

// Run the demo
runDemo().catch(console.error);
