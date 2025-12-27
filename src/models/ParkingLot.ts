import { ParkingFloor } from './ParkingFloor';
import { ParkingSpot } from './ParkingSpot';
import { ParkingTicket } from './ParkingTicket';
import { Vehicle } from './Vehicle';
import { SpotType, VehicleType } from './VehicleType';
import { v4 as uuidv4 } from 'uuid';

/**
 * Singleton class representing the entire parking lot
 * Manages multiple floors and parking operations
 * 
 * DESIGN PATTERN: SINGLETON PATTERN
 * =================================
 * 
 * WHY SINGLETON?
 * - Ensures only ONE parking lot instance exists in the system
 * - Provides global point of access to the parking lot
 * - Prevents multiple instances that could cause data inconsistency
 * - Centralizes parking lot management
 * 
 * HOW IT WORKS:
 * 1. Private constructor prevents direct instantiation
 * 2. Static instance variable holds the single instance
 * 3. getInstance() method controls instance creation
 * 4. First call creates instance, subsequent calls return existing instance
 * 
 * DESIGN PRINCIPLES APPLIED:
 * ========================
 * 
 * 1. SINGLE RESPONSIBILITY PRINCIPLE (SRP):
 *    - Manages parking lot operations (parking, unparking, spot allocation)
 *    - Coordinates between floors, spots, and tickets
 * 
 * 2. DEPENDENCY INVERSION PRINCIPLE (DIP):
 *    - Depends on abstractions (ParkingFloor, ParkingSpot interfaces)
 *    - Not tightly coupled to concrete implementations
 */
export class ParkingLot {
  // SINGLETON PATTERN: Static instance variable
  private static instance: ParkingLot;
  
  private name: string;
  private floors: Map<number, ParkingFloor>;
  private activeTickets: Map<string, ParkingTicket>;
  private ticketsByVehicle: Map<string, ParkingTicket>;

  // SINGLETON PATTERN: Private constructor prevents external instantiation
  private constructor(name: string) {
    this.name = name;
    this.floors = new Map();
    this.activeTickets = new Map();
    this.ticketsByVehicle = new Map();
  }

  /**
   * SINGLETON PATTERN: Public static method to get the single instance
   * 
   * Gets the singleton instance of ParkingLot
   * @param name - Name of the parking lot (used only on first initialization)
   * @returns The singleton instance
   */
  public static getInstance(name: string = 'Smart Parking Lot'): ParkingLot {
    // Lazy initialization - create instance only when first requested
    if (!ParkingLot.instance) {
      ParkingLot.instance = new ParkingLot(name);
    }
    return ParkingLot.instance;
  }

  /**
   * Resets the singleton instance (useful for testing)
   */
  public static resetInstance(): void {
    ParkingLot.instance = null as any;
  }

  public getName(): string {
    return this.name;
  }

  /**
   * Adds a floor to the parking lot
   * @param floor - The floor to add
   */
  public addFloor(floor: ParkingFloor): void {
    this.floors.set(floor.getFloorNumber(), floor);
  }

  /**
   * Gets a floor by its number
   * @param floorNumber - The floor number
   * @returns The floor or undefined if not found
   */
  public getFloor(floorNumber: number): ParkingFloor | undefined {
    return this.floors.get(floorNumber);
  }

  /**
   * Gets all floors in the parking lot
   * @returns Array of all floors
   */
  public getAllFloors(): ParkingFloor[] {
    return Array.from(this.floors.values()).sort((a, b) => a.getFloorNumber() - b.getFloorNumber());
  }

  /**
   * Finds an available parking spot for a vehicle
   * @param vehicleType - The type of vehicle
   * @returns Available parking spot or null if none found
   */
  public findAvailableSpot(vehicleType: VehicleType): ParkingSpot | null {
    // Determine the required spot type
    const requiredSpotType = this.getRequiredSpotType(vehicleType);
    
    // Try to find exact match first
    for (const floor of this.getAllFloors()) {
      const spot = floor.findAvailableSpot(requiredSpotType);
      if (spot) {
        return spot;
      }
    }

    // If no exact match, try larger spots (flexible allocation)
    if (requiredSpotType === SpotType.COMPACT) {
      for (const floor of this.getAllFloors()) {
        const spot = floor.findAvailableSpot(SpotType.MEDIUM) || floor.findAvailableSpot(SpotType.LARGE);
        if (spot) {
          return spot;
        }
      }
    } else if (requiredSpotType === SpotType.MEDIUM) {
      for (const floor of this.getAllFloors()) {
        const spot = floor.findAvailableSpot(SpotType.LARGE);
        if (spot) {
          return spot;
        }
      }
    }

    return null;
  }

  /**
   * Parks a vehicle in the parking lot
   * @param vehicle - The vehicle to park
   * @returns Parking ticket if successful, null otherwise
   */
  public parkVehicle(vehicle: Vehicle): ParkingTicket | null {
    // Check if vehicle is already parked
    if (this.ticketsByVehicle.has(vehicle.getLicensePlate())) {
      console.log(`Vehicle ${vehicle.getLicensePlate()} is already parked`);
      return null;
    }

    // Find available spot
    const spot = this.findAvailableSpot(vehicle.getVehicleType());
    if (!spot) {
      console.log(`No available spot for vehicle type: ${vehicle.getVehicleType()}`);
      return null;
    }

    // Assign vehicle to spot
    if (!spot.assignVehicle(vehicle)) {
      return null;
    }

    // Update floor availability
    const floor = this.getFloor(spot.getFloorNumber());
    if (floor) {
      floor.updateAvailability(spot.getSpotType(), false);
    }

    // Create ticket
    const ticketId = uuidv4();
    const ticket = new ParkingTicket(ticketId, vehicle, spot);
    
    this.activeTickets.set(ticketId, ticket);
    this.ticketsByVehicle.set(vehicle.getLicensePlate(), ticket);

    return ticket;
  }

  /**
   * Removes a vehicle from the parking lot
   * @param ticketId - The ticket ID
   * @returns The parking ticket with calculated fee, or null if not found
   */
  public unparkVehicle(ticketId: string): ParkingTicket | null {
    const ticket = this.activeTickets.get(ticketId);
    if (!ticket) {
      console.log(`Ticket ${ticketId} not found`);
      return null;
    }

    // Remove vehicle from spot
    const spot = ticket.getParkingSpot();
    spot.removeVehicle();

    // Update floor availability
    const floor = this.getFloor(spot.getFloorNumber());
    if (floor) {
      floor.updateAvailability(spot.getSpotType(), true);
    }

    // Update ticket
    ticket.setExitTime(new Date());

    // Remove from active tracking
    this.activeTickets.delete(ticketId);
    this.ticketsByVehicle.delete(ticket.getVehicle().getLicensePlate());

    return ticket;
  }

  /**
   * Gets a ticket by its ID
   * @param ticketId - The ticket ID
   * @returns The ticket or undefined if not found
   */
  public getTicket(ticketId: string): ParkingTicket | undefined {
    return this.activeTickets.get(ticketId);
  }

  /**
   * Gets the total number of available spots by type
   * @param spotType - The type of spot
   * @returns Total available spots
   */
  public getAvailableSpotCount(spotType: SpotType): number {
    let count = 0;
    for (const floor of this.floors.values()) {
      count += floor.getAvailableSpots(spotType);
    }
    return count;
  }

  /**
   * Gets the required spot type for a vehicle type
   * @param vehicleType - The vehicle type
   * @returns The required spot type
   */
  private getRequiredSpotType(vehicleType: VehicleType): SpotType {
    switch (vehicleType) {
      case VehicleType.MOTORCYCLE:
        return SpotType.COMPACT;
      case VehicleType.CAR:
        return SpotType.MEDIUM;
      case VehicleType.BUS:
        return SpotType.LARGE;
      default:
        return SpotType.MEDIUM;
    }
  }

  /**
   * Gets the current status of the parking lot
   * @returns Status object with availability information
   */
  public getStatus(): {
    name: string;
    totalFloors: number;
    availableSpots: { compact: number; medium: number; large: number };
    activeTickets: number;
  } {
    return {
      name: this.name,
      totalFloors: this.floors.size,
      availableSpots: {
        compact: this.getAvailableSpotCount(SpotType.COMPACT),
        medium: this.getAvailableSpotCount(SpotType.MEDIUM),
        large: this.getAvailableSpotCount(SpotType.LARGE)
      },
      activeTickets: this.activeTickets.size
    };
  }
}
