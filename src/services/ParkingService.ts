import { Mutex } from 'async-mutex';
import { ParkingLot } from '../models/ParkingLot';
import { Vehicle } from '../models/Vehicle';
import { VehicleType } from '../models/VehicleType';
import { ParkingTicket, TicketStatus } from '../models/ParkingTicket';
import { FeeCalculationService } from './FeeCalculationService';

/**
 * Service for managing parking operations with concurrency control
 * 
 * DESIGN PRINCIPLES APPLIED:
 * ========================
 * 
 * 1. SINGLE RESPONSIBILITY PRINCIPLE (SRP):
 *    - Coordinates parking operations (park, unpark, availability)
 *    - Delegates fee calculation to FeeCalculationService
 *    - Delegates spot allocation to ParkingLot
 * 
 * 2. DEPENDENCY INVERSION PRINCIPLE (DIP):
 *    - Depends on abstractions (ParkingLot, FeeCalculationService)
 *    - Dependencies are injected via constructor (Dependency Injection)
 *    - Not tightly coupled to concrete implementations
 * 
 * 3. CONCURRENCY CONTROL:
 *    - Uses Mutex (Mutual Exclusion) to prevent race conditions
 *    - Ensures thread-safe operations when multiple vehicles arrive simultaneously
 *    - Critical sections are protected by mutex locks
 * 
 * WHY CONCURRENCY MATTERS:
 * - Multiple vehicles can arrive at the same time
 * - Without mutex, two vehicles could be assigned the same spot
 * - Mutex ensures only one parking operation happens at a time
 */
export class ParkingService {
  private parkingLot: ParkingLot;
  private feeCalculationService: FeeCalculationService;
  
  // CONCURRENCY CONTROL: Mutex for thread-safe operations
  private mutex: Mutex;

  /**
   * DEPENDENCY INJECTION: Dependencies injected via constructor
   * 
   * BENEFITS:
   * - Easy to test (can inject mock objects)
   * - Loose coupling (can swap implementations)
   * - Follows Dependency Inversion Principle
   */
  constructor(parkingLot: ParkingLot, feeCalculationService?: FeeCalculationService) {
    this.parkingLot = parkingLot;
    this.feeCalculationService = feeCalculationService || new FeeCalculationService();
    this.mutex = new Mutex();
  }

  /**
   * CONCURRENCY CONTROL: Thread-safe parking operation
   * 
   * Parks a vehicle in the parking lot (thread-safe)
   * @param licensePlate - Vehicle license plate
   * @param vehicleType - Type of vehicle
   * @returns Parking ticket if successful, null otherwise
   * 
   * HOW MUTEX WORKS:
   * 1. acquire() - Wait for lock, then acquire it (blocks other threads)
   * 2. Critical section - Only one thread can execute this at a time
   * 3. release() - Release lock so other threads can proceed
   * 
   * PREVENTS RACE CONDITIONS:
   * - Without mutex: Two vehicles could get the same spot
   * - With mutex: Operations are serialized, ensuring data consistency
   */
  public async parkVehicle(licensePlate: string, vehicleType: VehicleType): Promise<ParkingTicket | null> {
    // CRITICAL SECTION START: Acquire mutex lock
    const release = await this.mutex.acquire();
    
    try {
      const vehicle = new Vehicle(licensePlate, vehicleType);
      const ticket = this.parkingLot.parkVehicle(vehicle);
      
      if (ticket) {
        console.log(`✅ Vehicle parked successfully!`);
        console.log(`   Ticket ID: ${ticket.getTicketId()}`);
        console.log(`   Vehicle: ${vehicle.getLicensePlate()} (${vehicleType})`);
        console.log(`   Spot: Floor ${ticket.getParkingSpot().getFloorNumber()}, Spot ${ticket.getParkingSpot().getSpotNumber()}`);
        console.log(`   Entry Time: ${ticket.getEntryTime().toLocaleString()}`);
      }
      
      return ticket;
    } finally {
      // CRITICAL SECTION END: Always release mutex lock
      // Using finally ensures lock is released even if error occurs
      // This prevents deadlock (lock never released = system frozen)
      release();
    }
  }

  /**
   * CONCURRENCY CONTROL: Thread-safe unpark operation
   * 
   * Removes a vehicle from the parking lot and calculates fee (thread-safe)
   * @param ticketId - The parking ticket ID
   * @returns Parking ticket with fee, or null if not found
   */
  public async unparkVehicle(ticketId: string): Promise<ParkingTicket | null> {
    // CRITICAL SECTION START: Acquire mutex lock
    const release = await this.mutex.acquire();
    
    try {
      const ticket = this.parkingLot.unparkVehicle(ticketId);
      
      if (ticket) {
        // Calculate fee
        const fee = this.feeCalculationService.calculateFee(ticket);
        ticket.setStatus(TicketStatus.PAID);
        
        console.log(`✅ Vehicle unparked successfully!`);
        console.log(`   Ticket ID: ${ticket.getTicketId()}`);
        console.log(`   Vehicle: ${ticket.getVehicle().getLicensePlate()}`);
        console.log(`   Duration: ${ticket.getParkingDurationInHours()} hour(s)`);
        console.log(`   Fee: $${fee}`);
        console.log(`   Exit Time: ${ticket.getExitTime()?.toLocaleString()}`);
      }
      
      return ticket;
    } finally {
      release();
    }
  }

  /**
   * Gets the current availability of parking spots
   * @returns Availability information
   */
  public getAvailability(): {
    compact: number;
    medium: number;
    large: number;
    total: number;
  } {
    const status = this.parkingLot.getStatus();
    const { compact, medium, large } = status.availableSpots;
    
    return {
      compact,
      medium,
      large,
      total: compact + medium + large
    };
  }

  /**
   * Gets the status of a parking ticket
   * @param ticketId - The ticket ID
   * @returns The ticket or undefined if not found
   */
  public getTicketStatus(ticketId: string): ParkingTicket | undefined {
    return this.parkingLot.getTicket(ticketId);
  }

  /**
   * Gets the overall status of the parking lot
   * @returns Status information
   */
  public getParkingLotStatus(): {
    name: string;
    totalFloors: number;
    availableSpots: { compact: number; medium: number; large: number };
    activeTickets: number;
  } {
    return this.parkingLot.getStatus();
  }

  /**
   * Gets the fee calculation service
   * @returns The fee calculation service
   */
  public getFeeCalculationService(): FeeCalculationService {
    return this.feeCalculationService;
  }
}
