import { SpotType } from './VehicleType';
import { Vehicle } from './Vehicle';

/**
 * Represents a single parking spot in the parking lot
 * 
 * DESIGN PRINCIPLES APPLIED:
 * ========================
 * 
 * 1. SINGLE RESPONSIBILITY PRINCIPLE (SRP):
 *    - Manages the state and behavior of a single parking spot
 *    - Handles vehicle assignment/removal for this spot only
 *    - Doesn't handle fee calculation or spot allocation logic
 * 
 * 2. ENCAPSULATION:
 *    - All fields are private
 *    - State changes only through controlled methods (assignVehicle, removeVehicle)
 *    - Prevents invalid state (e.g., can't assign vehicle to occupied spot)
 * 
 * 3. INFORMATION HIDING:
 *    - Internal implementation details (how availability is tracked) are hidden
 *    - External code only interacts through well-defined public interface
 */
export class ParkingSpot {
  // Private fields - encapsulation in action
  private id: string;
  private spotNumber: number;
  private floorNumber: number;
  private spotType: SpotType;
  private isAvailable: boolean;
  private currentVehicle: Vehicle | null;

  constructor(id: string, spotNumber: number, floorNumber: number, spotType: SpotType) {
    this.id = id;
    this.spotNumber = spotNumber;
    this.floorNumber = floorNumber;
    this.spotType = spotType;
    this.isAvailable = true;
    this.currentVehicle = null;
  }

  public getId(): string {
    return this.id;
  }

  public getSpotNumber(): number {
    return this.spotNumber;
  }

  public getFloorNumber(): number {
    return this.floorNumber;
  }

  public getSpotType(): SpotType {
    return this.spotType;
  }

  public getIsAvailable(): boolean {
    return this.isAvailable;
  }

  public getCurrentVehicle(): Vehicle | null {
    return this.currentVehicle;
  }

  /**
   * Assigns a vehicle to this parking spot
   * @param vehicle - The vehicle to assign
   * @returns true if assignment was successful, false otherwise
   */
  public assignVehicle(vehicle: Vehicle): boolean {
    if (!this.isAvailable) {
      return false;
    }
    this.currentVehicle = vehicle;
    this.isAvailable = false;
    vehicle.setEntryTime(new Date());
    return true;
  }

  /**
   * Removes the vehicle from this parking spot
   * @returns The vehicle that was removed, or null if spot was empty
   */
  public removeVehicle(): Vehicle | null {
    const vehicle = this.currentVehicle;
    this.currentVehicle = null;
    this.isAvailable = true;
    return vehicle;
  }

  public toString(): string {
    return `ParkingSpot(Floor: ${this.floorNumber}, Spot: ${this.spotNumber}, Type: ${this.spotType}, Available: ${this.isAvailable})`;
  }
}
