import { ParkingSpot } from './ParkingSpot';
import { SpotType } from './VehicleType';

/**
 * Represents a single floor in the parking lot
 * 
 * DESIGN PRINCIPLES APPLIED:
 * ========================
 * 
 * 1. SINGLE RESPONSIBILITY PRINCIPLE (SRP):
 *    - Manages parking spots on a single floor
 *    - Tracks availability for this floor only
 *    - Doesn't handle fee calculation or vehicle management
 * 
 * 2. COMPOSITION RELATIONSHIP:
 *    - ParkingFloor HAS-A collection of ParkingSpots
 *    - Floor owns its spots (strong relationship)
 *    - Spots don't exist independently of floor
 * 
 * 3. ENCAPSULATION:
 *    - Internal data structures (Maps) are private
 *    - Availability tracking is hidden from external code
 *    - Provides clean public interface for spot management
 * 
 * 4. PERFORMANCE OPTIMIZATION:
 *    - Maintains availability count cache (availableSpotsByType)
 *    - O(1) lookup for available spots instead of O(n) iteration
 *    - Trade-off: Extra memory for faster queries
 */
export class ParkingFloor {
  private floorNumber: number;
  
  // COMPOSITION: Floor contains and manages parking spots
  private parkingSpots: Map<string, ParkingSpot>;
  
  // PERFORMANCE OPTIMIZATION: Cache for O(1) availability lookups
  private availableSpotsByType: Map<SpotType, number>;

  constructor(floorNumber: number) {
    this.floorNumber = floorNumber;
    this.parkingSpots = new Map();
    this.availableSpotsByType = new Map([
      [SpotType.COMPACT, 0],
      [SpotType.MEDIUM, 0],
      [SpotType.LARGE, 0]
    ]);
  }

  public getFloorNumber(): number {
    return this.floorNumber;
  }

  /**
   * Adds a parking spot to this floor
   * @param spot - The parking spot to add
   */
  public addParkingSpot(spot: ParkingSpot): void {
    this.parkingSpots.set(spot.getId(), spot);
    if (spot.getIsAvailable()) {
      const currentCount = this.availableSpotsByType.get(spot.getSpotType()) || 0;
      this.availableSpotsByType.set(spot.getSpotType(), currentCount + 1);
    }
  }

  /**
   * Finds an available parking spot of the specified type
   * @param spotType - The type of spot to find
   * @returns Available parking spot or null if none found
   */
  public findAvailableSpot(spotType: SpotType): ParkingSpot | null {
    for (const spot of this.parkingSpots.values()) {
      if (spot.getIsAvailable() && spot.getSpotType() === spotType) {
        return spot;
      }
    }
    return null;
  }

  /**
   * Gets the number of available spots by type
   * @param spotType - The type of spot
   * @returns Number of available spots
   */
  public getAvailableSpots(spotType: SpotType): number {
    return this.availableSpotsByType.get(spotType) || 0;
  }

  /**
   * Updates the availability count when a spot's status changes
   * @param spotType - The type of spot
   * @param isNowAvailable - Whether the spot is now available
   */
  public updateAvailability(spotType: SpotType, isNowAvailable: boolean): void {
    const currentCount = this.availableSpotsByType.get(spotType) || 0;
    if (isNowAvailable) {
      this.availableSpotsByType.set(spotType, currentCount + 1);
    } else {
      this.availableSpotsByType.set(spotType, Math.max(0, currentCount - 1));
    }
  }

  /**
   * Gets all parking spots on this floor
   * @returns Array of all parking spots
   */
  public getAllSpots(): ParkingSpot[] {
    return Array.from(this.parkingSpots.values());
  }

  /**
   * Gets total number of spots on this floor
   * @returns Total spot count
   */
  public getTotalSpots(): number {
    return this.parkingSpots.size;
  }

  public toString(): string {
    return `Floor ${this.floorNumber}: ${this.parkingSpots.size} spots (Compact: ${this.getAvailableSpots(SpotType.COMPACT)}, Medium: ${this.getAvailableSpots(SpotType.MEDIUM)}, Large: ${this.getAvailableSpots(SpotType.LARGE)} available)`;
  }
}
