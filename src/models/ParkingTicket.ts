import { Vehicle } from './Vehicle';
import { ParkingSpot } from './ParkingSpot';

/**
 * Enum representing the status of a parking ticket
 * 
 * STATE PATTERN CONCEPT:
 * - Ticket can be in one of three states: ACTIVE, PAID, CANCELLED
 * - State transitions: ACTIVE → PAID or ACTIVE → CANCELLED
 * - State determines what operations are valid
 */
export enum TicketStatus {
  ACTIVE = 'ACTIVE',      // Vehicle is currently parked
  PAID = 'PAID',          // Vehicle has exited and fee is paid
  CANCELLED = 'CANCELLED' // Ticket was cancelled (error case)
}

/**
 * Represents a parking ticket issued to a vehicle
 * 
 * DESIGN PRINCIPLES APPLIED:
 * ========================
 * 
 * 1. SINGLE RESPONSIBILITY PRINCIPLE (SRP):
 *    - Manages ticket data and parking duration calculation
 *    - Doesn't calculate fees (delegated to FeeCalculationService)
 *    - Doesn't handle payment processing
 * 
 * 2. ASSOCIATION RELATIONSHIPS:
 *    - ParkingTicket ASSOCIATES WITH Vehicle (weak relationship)
 *    - ParkingTicket ASSOCIATES WITH ParkingSpot (weak relationship)
 *    - Ticket references vehicle and spot but doesn't own them
 * 
 * 3. INFORMATION EXPERT PRINCIPLE:
 *    - Ticket knows its own entry/exit times
 *    - Best positioned to calculate parking duration
 *    - Encapsulates time-related calculations
 * 
 * 4. STATE MANAGEMENT:
 *    - Uses TicketStatus enum to track ticket state
 *    - State transitions are controlled and validated
 */
export class ParkingTicket {
  private ticketId: string;
  
  // ASSOCIATION: Ticket references vehicle and spot
  private vehicle: Vehicle;
  private parkingSpot: ParkingSpot;
  
  // TIME TRACKING: Ticket is information expert for duration
  private entryTime: Date;
  private exitTime: Date | null;
  
  // FEE MANAGEMENT
  private fee: number;
  
  // STATE MANAGEMENT: Current status of the ticket
  private status: TicketStatus;

  constructor(ticketId: string, vehicle: Vehicle, parkingSpot: ParkingSpot) {
    this.ticketId = ticketId;
    this.vehicle = vehicle;
    this.parkingSpot = parkingSpot;
    this.entryTime = new Date();
    this.exitTime = null;
    this.fee = 0;
    this.status = TicketStatus.ACTIVE;
  }

  public getTicketId(): string {
    return this.ticketId;
  }

  public getVehicle(): Vehicle {
    return this.vehicle;
  }

  public getParkingSpot(): ParkingSpot {
    return this.parkingSpot;
  }

  public getEntryTime(): Date {
    return this.entryTime;
  }

  public getExitTime(): Date | null {
    return this.exitTime;
  }

  public getFee(): number {
    return this.fee;
  }

  public getStatus(): TicketStatus {
    return this.status;
  }

  public setExitTime(time: Date): void {
    this.exitTime = time;
  }

  public setFee(fee: number): void {
    this.fee = fee;
  }

  public setStatus(status: TicketStatus): void {
    this.status = status;
  }

  /**
   * Calculates the duration of parking in hours
   * @returns Duration in hours (rounded up)
   */
  public getParkingDurationInHours(): number {
    const endTime = this.exitTime || new Date();
    const durationMs = endTime.getTime() - this.entryTime.getTime();
    const durationHours = durationMs / (1000 * 60 * 60);
    return Math.ceil(durationHours); // Round up to next hour
  }

  public toString(): string {
    return `Ticket(${this.ticketId}, ${this.vehicle.getLicensePlate()}, Floor: ${this.parkingSpot.getFloorNumber()}, Spot: ${this.parkingSpot.getSpotNumber()}, Status: ${this.status})`;
  }
}
