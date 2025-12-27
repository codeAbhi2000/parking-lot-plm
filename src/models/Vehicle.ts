import { VehicleType } from './VehicleType';

/**
 * Represents a vehicle in the parking lot system
 * 
 * DESIGN PRINCIPLES APPLIED:
 * ========================
 * 
 * 1. SINGLE RESPONSIBILITY PRINCIPLE (SRP):
 *    - This class has ONE responsibility: managing vehicle data
 *    - It doesn't handle parking logic, fee calculation, or spot allocation
 *    - Those responsibilities belong to other classes (ParkingService, FeeCalculationService)
 * 
 * 2. ENCAPSULATION:
 *    - All fields are private
 *    - Access only through public getter/setter methods
 *    - Internal state is protected from external modification
 * 
 * 3. OPEN/CLOSED PRINCIPLE (OCP):
 *    - Open for extension: Can add new vehicle properties without modifying existing code
 *    - Closed for modification: Core vehicle behavior is stable
 */
export class Vehicle {
  // Private fields ensure encapsulation
  private licensePlate: string;
  private vehicleType: VehicleType;
  private entryTime?: Date;

  constructor(licensePlate: string, vehicleType: VehicleType) {
    this.licensePlate = licensePlate;
    this.vehicleType = vehicleType;
  }

  public getLicensePlate(): string {
    return this.licensePlate;
  }

  public getVehicleType(): VehicleType {
    return this.vehicleType;
  }

  public setEntryTime(time: Date): void {
    this.entryTime = time;
  }

  public getEntryTime(): Date | undefined {
    return this.entryTime;
  }

  public toString(): string {
    return `Vehicle(${this.licensePlate}, ${this.vehicleType})`;
  }
}
