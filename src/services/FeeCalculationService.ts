import { VehicleType } from '../models/VehicleType';
import { ParkingTicket } from '../models/ParkingTicket';

/**
 * DESIGN PATTERN: STRATEGY PATTERN
 * =================================
 * 
 * Interface for fee calculation strategy
 * 
 * WHY STRATEGY PATTERN?
 * - Allows different fee calculation algorithms to be used interchangeably
 * - Easy to add new pricing models without modifying existing code
 * - Supports runtime switching between different pricing strategies
 * 
 * EXAMPLES OF DIFFERENT STRATEGIES:
 * - HourlyRateFeeStrategy (current implementation)
 * - FlatRateFeeStrategy (fixed fee regardless of time)
 * - DynamicPricingStrategy (surge pricing during peak hours)
 * - WeekendDiscountStrategy (discounts on weekends)
 * 
 * DESIGN PRINCIPLES:
 * - OPEN/CLOSED PRINCIPLE: Open for extension (new strategies), closed for modification
 * - DEPENDENCY INVERSION: Clients depend on interface, not concrete implementations
 */
export interface FeeCalculationStrategy {
  calculateFee(vehicleType: VehicleType, hours: number): number;
}

/**
 * STRATEGY PATTERN: Concrete Strategy Implementation #1
 * 
 * Default hourly rate fee calculation strategy
 * 
 * SINGLE RESPONSIBILITY: Only handles hourly rate calculation logic
 */
export class HourlyRateFeeStrategy implements FeeCalculationStrategy {
  private readonly rates: Map<VehicleType, number>;

  constructor(customRates?: Map<VehicleType, number>) {
    // Default rates per hour
    this.rates = customRates || new Map([
      [VehicleType.MOTORCYCLE, 2],
      [VehicleType.CAR, 5],
      [VehicleType.BUS, 10]
    ]);
  }

  public calculateFee(vehicleType: VehicleType, hours: number): number {
    const hourlyRate = this.rates.get(vehicleType) || 5;
    return hourlyRate * hours;
  }

  public getRate(vehicleType: VehicleType): number {
    return this.rates.get(vehicleType) || 5;
  }

  public setRate(vehicleType: VehicleType, rate: number): void {
    this.rates.set(vehicleType, rate);
  }
}

/**
 * STRATEGY PATTERN: Context Class
 * 
 * Service for calculating parking fees
 * 
 * HOW STRATEGY PATTERN WORKS HERE:
 * 1. This class (Context) holds a reference to a Strategy interface
 * 2. It delegates fee calculation to the current strategy
 * 3. Strategy can be changed at runtime via setStrategy()
 * 
 * BENEFITS:
 * - Eliminates complex conditional logic (no if-else for different pricing)
 * - Easy to add new pricing models (just create new strategy class)
 * - Supports runtime strategy switching (e.g., weekend vs weekday pricing)
 * 
 * DESIGN PRINCIPLES:
 * - DEPENDENCY INVERSION: Depends on FeeCalculationStrategy interface, not concrete class
 * - OPEN/CLOSED: Open for extension (new strategies), closed for modification
 * - SINGLE RESPONSIBILITY: Only responsible for coordinating fee calculation
 */
export class FeeCalculationService {
  // STRATEGY PATTERN: Reference to strategy interface
  private strategy: FeeCalculationStrategy;

  // DEPENDENCY INJECTION: Strategy can be injected via constructor
  constructor(strategy?: FeeCalculationStrategy) {
    // Default strategy if none provided
    this.strategy = strategy || new HourlyRateFeeStrategy();
  }

  /**
   * STRATEGY PATTERN: Delegates calculation to current strategy
   * 
   * Calculates the parking fee for a ticket
   * @param ticket - The parking ticket
   * @returns The calculated fee
   */
  public calculateFee(ticket: ParkingTicket): number {
    const hours = ticket.getParkingDurationInHours();
    const vehicleType = ticket.getVehicle().getVehicleType();
    
    // Delegate to strategy - this is the key to Strategy Pattern
    const fee = this.strategy.calculateFee(vehicleType, hours);
    
    // Update ticket with calculated fee
    ticket.setFee(fee);
    
    return fee;
  }

  /**
   * STRATEGY PATTERN: Allows runtime strategy switching
   * 
   * Sets a new fee calculation strategy
   * @param strategy - The new strategy
   * 
   * EXAMPLE USAGE:
   * service.setStrategy(new WeekendDiscountStrategy());
   * service.setStrategy(new DynamicPricingStrategy());
   */
  public setStrategy(strategy: FeeCalculationStrategy): void {
    this.strategy = strategy;
  }

  /**
   * Gets the current strategy
   * @returns The current fee calculation strategy
   */
  public getStrategy(): FeeCalculationStrategy {
    return this.strategy;
  }
}
