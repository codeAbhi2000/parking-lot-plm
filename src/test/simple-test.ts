import { ParkingLotInitializer } from '../utils/ParkingLotInitializer';
import { ParkingService } from '../services/ParkingService';
import { VehicleType, SpotType } from '../models/VehicleType';
import { DEFAULT_CONFIG } from '../config/ParkingLotConfig';

/**
 * Simple test to verify the parking lot system works correctly
 */
async function simpleTest() {
  console.log('Testing Smart Parking Lot System...\n');

  // Initialize
  const parkingLot = ParkingLotInitializer.initialize(DEFAULT_CONFIG);
  const parkingService = new ParkingService(parkingLot);

  // Test 1: Park a car
  console.log('Test 1: Parking a car...');
  const ticket1 = await parkingService.parkVehicle('ABC-123', VehicleType.CAR);
  console.log(ticket1 ? '✅ PASS' : '❌ FAIL');
  console.log();

  // Test 2: Check availability
  console.log('Test 2: Checking availability...');
  const availability = parkingService.getAvailability();
  console.log(`Available: ${availability.total} spots`);
  console.log(availability.total === 89 ? '✅ PASS' : '❌ FAIL');
  console.log();

  // Test 3: Unpark and calculate fee
  console.log('Test 3: Unparking vehicle and calculating fee...');
  if (ticket1) {
    // Set entry time to 2 hours ago
    (ticket1 as any).entryTime = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const exitTicket = await parkingService.unparkVehicle(ticket1.getTicketId());
    console.log(`Fee: $${exitTicket?.getFee()}`);
    console.log(exitTicket?.getFee() === 10 ? '✅ PASS (2 hours × $5/hour)' : '❌ FAIL');
  }
  console.log();

  // Test 4: Concurrent parking
  console.log('Test 4: Concurrent parking operations...');
  const promises = [
    parkingService.parkVehicle('XYZ-001', VehicleType.MOTORCYCLE),
    parkingService.parkVehicle('XYZ-002', VehicleType.CAR),
    parkingService.parkVehicle('XYZ-003', VehicleType.BUS),
  ];
  const results = await Promise.all(promises);
  const allSuccess = results.every(r => r !== null);
  console.log(allSuccess ? '✅ PASS' : '❌ FAIL');
  console.log();

  console.log('All tests completed!');
}

simpleTest().catch(console.error);
