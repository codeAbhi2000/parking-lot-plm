# Design Patterns & SOLID Principles - Quick Reference

## 📋 Overview

This document provides a comprehensive guide to all design patterns and SOLID principles used in the Smart Parking Lot System.

---

## 🎨 Design Patterns Used

### 1. **Singleton Pattern**

**Location:** [`ParkingLot.ts`](file:///d:/AirTribe/parking-lot-plm/src/models/ParkingLot.ts)

**Purpose:** Ensures only one instance of the parking lot exists

**Implementation:**
```typescript
export class ParkingLot {
  private static instance: ParkingLot;  // Single instance
  
  private constructor(name: string) {   // Private constructor
    // Initialization
  }
  
  public static getInstance(): ParkingLot {  // Global access point
    if (!ParkingLot.instance) {
      ParkingLot.instance = new ParkingLot(name);
    }
    return ParkingLot.instance;
  }
}
```

**Benefits:**
- Prevents multiple parking lot instances
- Centralized management
- Global access point
- Data consistency

---

### 2. **Strategy Pattern**

**Location:** [`FeeCalculationService.ts`](file:///d:/AirTribe/parking-lot-plm/src/services/FeeCalculationService.ts)

**Purpose:** Allows interchangeable fee calculation algorithms

**Implementation:**
```typescript
// Strategy Interface
export interface FeeCalculationStrategy {
  calculateFee(vehicleType: VehicleType, hours: number): number;
}

// Concrete Strategy
export class HourlyRateFeeStrategy implements FeeCalculationStrategy {
  calculateFee(vehicleType: VehicleType, hours: number): number {
    // Hourly rate logic
  }
}

// Context Class
export class FeeCalculationService {
  private strategy: FeeCalculationStrategy;
  
  public setStrategy(strategy: FeeCalculationStrategy): void {
    this.strategy = strategy;  // Runtime switching
  }
}
```

**Benefits:**
- Easy to add new pricing models
- Runtime strategy switching
- Eliminates complex if-else chains
- Open for extension

**Possible Strategies:**
- `HourlyRateFeeStrategy` (current)
- `FlatRateFeeStrategy`
- `DynamicPricingStrategy` (surge pricing)
- `WeekendDiscountStrategy`

---

### 3. **Factory Pattern**

**Location:** [`ParkingLotInitializer.ts`](file:///d:/AirTribe/parking-lot-plm/src/utils/ParkingLotInitializer.ts)

**Purpose:** Encapsulates complex object creation

**Implementation:**
```typescript
export class ParkingLotInitializer {
  public static initialize(config: ParkingLotConfiguration): ParkingLot {
    // Create parking lot
    // Create floors
    // Create spots
    // Configure everything
    return parkingLot;
  }
}
```

**Benefits:**
- Hides creation complexity
- Centralized configuration
- Separation of concerns
- Easy to modify initialization logic

---

### 4. **Repository Pattern** (Conceptual)

**Location:** Data access layer (ready for database integration)

**Purpose:** Abstracts data access logic

**Current Implementation:**
- In-memory Maps for storage
- Easy migration to database

**Future Implementation:**
```typescript
interface ParkingRepository {
  saveTicket(ticket: ParkingTicket): Promise<void>;
  findTicket(id: string): Promise<ParkingTicket>;
  updateSpot(spot: ParkingSpot): Promise<void>;
}
```

---

## 🏛️ SOLID Principles

### 1. **Single Responsibility Principle (SRP)**

*"A class should have one, and only one, reason to change"*

**Examples:**

| Class | Single Responsibility |
|-------|----------------------|
| `Vehicle` | Manages vehicle data only |
| `ParkingSpot` | Manages single spot state |
| `ParkingFloor` | Manages spots on one floor |
| `ParkingTicket` | Manages ticket data and duration |
| `FeeCalculationService` | Calculates fees only |
| `ParkingService` | Coordinates parking operations |

**Anti-Example (What we avoided):**
```typescript
// BAD: Multiple responsibilities
class ParkingSpot {
  assignVehicle() { }
  calculateFee() { }      // Should be in FeeService
  processPayment() { }    // Should be in PaymentService
  sendNotification() { }  // Should be in NotificationService
}
```

---

### 2. **Open/Closed Principle (OCP)**

*"Open for extension, closed for modification"*

**Example: Strategy Pattern**

Adding new fee calculation without modifying existing code:

```typescript
// NEW strategy - no modification to existing code
export class WeekendDiscountStrategy implements FeeCalculationStrategy {
  calculateFee(vehicleType: VehicleType, hours: number): number {
    const baseRate = getBaseRate(vehicleType);
    const discount = isWeekend() ? 0.2 : 0;
    return baseRate * hours * (1 - discount);
  }
}

// Use it
service.setStrategy(new WeekendDiscountStrategy());
```

**No changes needed to:**
- `FeeCalculationService`
- `ParkingService`
- Any existing code

---

### 3. **Liskov Substitution Principle (LSP)**

*"Objects should be replaceable with instances of their subtypes"*

**Example: Fee Strategies**

```typescript
// Any strategy can replace another
let strategy: FeeCalculationStrategy;

strategy = new HourlyRateFeeStrategy();
strategy = new FlatRateFeeStrategy();
strategy = new DynamicPricingStrategy();

// All work the same way
const fee = strategy.calculateFee(vehicleType, hours);
```

---

### 4. **Interface Segregation Principle (ISP)**

*"Clients should not depend on interfaces they don't use"*

**Example: Focused Interfaces**

```typescript
// GOOD: Small, focused interface
interface FeeCalculationStrategy {
  calculateFee(vehicleType: VehicleType, hours: number): number;
}

// BAD: Fat interface (what we avoided)
interface ParkingOperations {
  parkVehicle();
  unparkVehicle();
  calculateFee();
  processPayment();
  sendNotification();
  generateReport();
  // Too many responsibilities!
}
```

---

### 5. **Dependency Inversion Principle (DIP)**

*"Depend on abstractions, not concretions"*

**Example: ParkingService**

```typescript
export class ParkingService {
  // Depends on abstractions (interfaces/classes), not implementations
  constructor(
    parkingLot: ParkingLot,                          // Abstraction
    feeCalculationService: FeeCalculationService     // Abstraction
  ) {
    this.parkingLot = parkingLot;
    this.feeCalculationService = feeCalculationService;
  }
}

// Easy to test with mocks
const mockParkingLot = new MockParkingLot();
const mockFeeService = new MockFeeService();
const service = new ParkingService(mockParkingLot, mockFeeService);
```

---

## 🔒 Concurrency Control

### Mutex (Mutual Exclusion)

**Location:** [`ParkingService.ts`](file:///d:/AirTribe/parking-lot-plm/src/services/ParkingService.ts)

**Purpose:** Prevents race conditions in concurrent operations

**Implementation:**
```typescript
export class ParkingService {
  private mutex: Mutex;
  
  public async parkVehicle(...): Promise<ParkingTicket | null> {
    const release = await this.mutex.acquire();  // Wait for lock
    
    try {
      // CRITICAL SECTION
      // Only one thread can execute this at a time
      return this.parkingLot.parkVehicle(vehicle);
    } finally {
      release();  // Always release lock
    }
  }
}
```

**Why It Matters:**

Without Mutex:
```
Thread 1: Check spot available ✓
Thread 2: Check spot available ✓  (same spot!)
Thread 1: Assign vehicle A
Thread 2: Assign vehicle B        (CONFLICT!)
```

With Mutex:
```
Thread 1: Acquire lock → Assign vehicle A → Release lock
Thread 2: Wait... → Acquire lock → Find different spot → Release lock
```

---

## 🏗️ Object Relationships

### 1. **Composition** (Strong "has-a")

**ParkingFloor HAS-A ParkingSpot**
- Floor owns its spots
- Spots don't exist without floor
- Strong lifecycle dependency

```typescript
export class ParkingFloor {
  private parkingSpots: Map<string, ParkingSpot>;  // Composition
}
```

### 2. **Association** (Weak "uses-a")

**ParkingTicket ASSOCIATES WITH Vehicle**
- Ticket references vehicle
- Vehicle exists independently
- Weak relationship

```typescript
export class ParkingTicket {
  private vehicle: Vehicle;      // Association
  private parkingSpot: ParkingSpot;  // Association
}
```

---

## 📊 Additional Principles

### 1. **Encapsulation**

All classes use private fields with public methods:

```typescript
export class Vehicle {
  private licensePlate: string;  // Private
  
  public getLicensePlate(): string {  // Public getter
    return this.licensePlate;
  }
}
```

### 2. **Information Hiding**

Internal implementation details are hidden:

```typescript
export class ParkingFloor {
  // Hidden: How availability is tracked
  private availableSpotsByType: Map<SpotType, number>;
  
  // Public: What clients need
  public getAvailableSpots(spotType: SpotType): number {
    return this.availableSpotsByType.get(spotType) || 0;
  }
}
```

### 3. **Information Expert**

Objects that have the data should have the behavior:

```typescript
export class ParkingTicket {
  private entryTime: Date;
  private exitTime: Date;
  
  // Ticket has the time data, so it calculates duration
  public getParkingDurationInHours(): number {
    const durationMs = this.exitTime.getTime() - this.entryTime.getTime();
    return Math.ceil(durationMs / (1000 * 60 * 60));
  }
}
```

---

## 🎯 Summary Table

| Pattern/Principle | Class/File | Benefit |
|------------------|------------|---------|
| **Singleton** | `ParkingLot` | Single instance, global access |
| **Strategy** | `FeeCalculationService` | Interchangeable algorithms |
| **Factory** | `ParkingLotInitializer` | Encapsulated creation |
| **Repository** | Data layer | Abstracted data access |
| **SRP** | All classes | Single responsibility |
| **OCP** | Strategy pattern | Open for extension |
| **LSP** | Fee strategies | Substitutable implementations |
| **ISP** | Focused interfaces | No fat interfaces |
| **DIP** | `ParkingService` | Depend on abstractions |
| **Mutex** | `ParkingService` | Thread-safe operations |

---

## 🚀 Benefits Achieved

✅ **Maintainability** - Easy to understand and modify  
✅ **Extensibility** - Easy to add new features  
✅ **Testability** - Easy to write unit tests  
✅ **Scalability** - Ready for production deployment  
✅ **Thread-Safety** - Handles concurrent operations  
✅ **Flexibility** - Easy to swap implementations  

---

## 📚 Learn More

- **Singleton Pattern**: Ensures single instance
- **Strategy Pattern**: Encapsulates algorithms
- **Factory Pattern**: Encapsulates object creation
- **SOLID Principles**: Foundation of good OOP design
- **Concurrency**: Mutex prevents race conditions

Each file in the codebase now has detailed comments explaining which patterns and principles are applied!
