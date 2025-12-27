# 🚗 Smart Parking Lot Management System

A comprehensive **Low-Level Design (LLD)** implementation of a smart parking lot backend system in TypeScript. This system efficiently manages vehicle entry/exit, parking spot allocation, and fee calculation with support for concurrent operations.

## 📋 Table of Contents

- [Features](#-features)
- [System Architecture](#-system-architecture)
- [Design Patterns](#-design-patterns)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Usage](#-usage)
- [Database Schema](#-database-schema)
- [API Reference](#-api-reference)
- [Configuration](#-configuration)
- [Scalability Considerations](#-scalability-considerations)

## ✨ Features

### Core Functionality
- ✅ **Automatic Spot Allocation**: Intelligently assigns parking spots based on vehicle size and availability
- ✅ **Multi-Floor Support**: Manages multiple parking floors with different spot types
- ✅ **Real-Time Tracking**: Updates parking spot availability in real-time
- ✅ **Fee Calculation**: Calculates parking fees based on duration and vehicle type
- ✅ **Concurrency Handling**: Thread-safe operations using mutex locks
- ✅ **Flexible Pricing**: Configurable pricing strategy using Strategy pattern

### Vehicle Types Supported
- 🏍️ **Motorcycle** → Compact spots
- 🚗 **Car** → Medium spots
- 🚌 **Bus** → Large spots

### Spot Allocation Strategy
- **Exact Match First**: Tries to find the exact spot type for the vehicle
- **Flexible Allocation**: If no exact match, assigns larger spots (e.g., car can use large spot)
- **Floor-by-Floor Search**: Searches from bottom floor upwards

## 🏗️ System Architecture

### Layered Architecture

```
┌─────────────────────────────────────┐
│     Application Layer (Demo)       │
├─────────────────────────────────────┤
│     Service Layer                   │
│  - ParkingService                   │
│  - FeeCalculationService            │
├─────────────────────────────────────┤
│     Domain Model Layer              │
│  - ParkingLot (Singleton)           │
│  - ParkingFloor                     │
│  - ParkingSpot                      │
│  - ParkingTicket                    │
│  - Vehicle                          │
├─────────────────────────────────────┤
│     Utilities & Config              │
│  - ParkingLotInitializer            │
│  - Configuration                    │
└─────────────────────────────────────┘
```

### Class Diagram

```mermaid
classDiagram
    %% Core Domain Models
    class ParkingLot {
        -static instance: ParkingLot
        -floors: Map~number, ParkingFloor~
        -activeTickets: Map~string, ParkingTicket~
        +getInstance() ParkingLot
        +parkVehicle(vehicle) ParkingTicket
        +unparkVehicle(ticketId) ParkingTicket
        +findAvailableSpot(vehicleType) ParkingSpot
        +getAvailability() Object
    }

    class ParkingFloor {
        -floorNumber: number
        -parkingSpots: Map~string, ParkingSpot~
        +addParkingSpot(spot) void
        +findAvailableSpot(spotType) ParkingSpot
    }

    class ParkingSpot {
        -id: string
        -spotType: SpotType
        -isAvailable: boolean
        -currentVehicle: Vehicle | null
        +assignVehicle(vehicle) boolean
        +removeVehicle() Vehicle
    }

    class Vehicle {
        -licensePlate: string
        -vehicleType: VehicleType
    }

    class ParkingTicket {
        -ticketId: string
        -vehicle: Vehicle
        -parkingSpot: ParkingSpot
        -entryTime: Date
        -fee: number
        +getParkingDurationInHours() number
    }

    class ParkingService {
        -parkingLot: ParkingLot
        -feeCalculationService: FeeCalculationService
        -mutex: Mutex
        +parkVehicle(plate, type) Promise~ParkingTicket~
        +unparkVehicle(ticketId) Promise~ParkingTicket~
    }

    class FeeCalculationService {
        -strategy: FeeCalculationStrategy
        +calculateFee(ticket) number
    }

    class FeeCalculationStrategy {
        <<interface>>
        +calculateFee(vehicleType, hours) numer
    }

    %% Relationships
    ParkingLot *-- "1..*" ParkingFloor : Composition
    ParkingFloor *-- "1..*" ParkingSpot : Composition
    ParkingSpot o-- "0..1" Vehicle : Aggregation
    ParkingTicket --> Vehicle : References
    ParkingTicket --> ParkingSpot : References
    ParkingService --> ParkingLot : Uses
    ParkingService --> FeeCalculationService : Uses
    FeeCalculationService o-- FeeCalculationStrategy : Strategy
```

**Relationship Legend:**
- **Composition (`*--`)**: Strong ownership (e.g., Lot owns Floors)
- **Aggregation (`o--`)**: Weak ownership (e.g., Spot holds Vehicle)
- **Association (`-->`)**: Reference (e.g., Ticket refers to Vehicle)

## 🎨 Design Patterns

### 1. **Singleton Pattern**
- **Class**: `ParkingLot`
- **Purpose**: Ensures only one instance of the parking lot exists
- **Benefits**: Centralized management, prevents multiple instances

### 2. **Strategy Pattern**
- **Interface**: `FeeCalculationStrategy`
- **Implementation**: `HourlyRateFeeStrategy`
- **Purpose**: Allows flexible fee calculation algorithms
- **Benefits**: Easy to add new pricing models (flat rate, dynamic pricing, etc.)

### 3. **Repository Pattern**
- **Purpose**: Abstracts data access layer
- **Benefits**: Easy migration from in-memory to database storage

### 4. **Factory Pattern**
- **Class**: `ParkingLotInitializer`
- **Purpose**: Creates and initializes parking lot with configuration
- **Benefits**: Separation of object creation from business logic

## 📁 Project Structure

```
parking-lot-plm/
├── src/
│   ├── models/                    # Domain models
│   │   ├── Vehicle.ts            # Vehicle entity
│   │   ├── VehicleType.ts        # Enums and type definitions
│   │   ├── ParkingSpot.ts        # Parking spot entity
│   │   ├── ParkingTicket.ts      # Ticket entity
│   │   ├── ParkingFloor.ts       # Floor management
│   │   └── ParkingLot.ts         # Main parking lot (Singleton)
│   │
│   ├── services/                  # Business logic layer
│   │   ├── ParkingService.ts     # Main parking operations
│   │   └── FeeCalculationService.ts  # Fee calculation
│   │
│   ├── config/                    # Configuration
│   │   └── ParkingLotConfig.ts   # Parking lot settings
│   │
│   ├── utils/                     # Utilities
│   │   └── ParkingLotInitializer.ts  # Initialization helper
│   │
│   ├── test/                      # Demo and tests
│   │   └── demo.ts               # Comprehensive demo
│   │
│   └── index.ts                   # Public API exports
│
├── database/
│   └── schema.sql                 # PostgreSQL database schema
│
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Steps

1. **Clone or navigate to the project directory**
```bash
cd parking-lot-plm
```

2. **Install dependencies**
```bash
npm install
```

3. **Build the project**
```bash
npm run build
```

## 💻 Usage

### Running the Demo

The demo showcases all major features including parking, unparking, fee calculation, and concurrent operations.

```bash
npm test
```

### Using as a Library

```typescript
import { 
  ParkingLotInitializer, 
  ParkingService, 
  VehicleType,
  DEFAULT_CONFIG 
} from './src/index';

// Initialize parking lot
const parkingLot = ParkingLotInitializer.initialize(DEFAULT_CONFIG);
const parkingService = new ParkingService(parkingLot);

// Park a vehicle
const ticket = await parkingService.parkVehicle('ABC-123', VehicleType.CAR);
console.log(`Ticket ID: ${ticket?.getTicketId()}`);

// Check availability
const availability = parkingService.getAvailability();
console.log(`Available spots: ${availability.total}`);

// Unpark vehicle and calculate fee
const exitTicket = await parkingService.unparkVehicle(ticket!.getTicketId());
console.log(`Fee: $${exitTicket?.getFee()}`);
```

### Custom Configuration

```typescript
import { ParkingLotConfiguration, SpotType } from './src/index';

const customConfig: ParkingLotConfiguration = {
  name: 'My Parking Lot',
  numberOfFloors: 5,
  spotsPerFloor: {
    [SpotType.COMPACT]: 20,
    [SpotType.MEDIUM]: 30,
    [SpotType.LARGE]: 10
  }
};

const parkingLot = ParkingLotInitializer.initialize(customConfig);
```

### Custom Fee Strategy

```typescript
import { FeeCalculationStrategy, VehicleType } from './src/index';

class CustomFeeStrategy implements FeeCalculationStrategy {
  calculateFee(vehicleType: VehicleType, hours: number): number {
    // First hour free, then $3/hour
    return hours > 1 ? (hours - 1) * 3 : 0;
  }
}

const feeService = new FeeCalculationService(new CustomFeeStrategy());
const parkingService = new ParkingService(parkingLot, feeService);
```

## 🗄️ Database Schema

The system includes a production-ready PostgreSQL schema with:

- **Tables**: vehicles, parking_spots, parking_tickets, parking_floors, fee_configuration
- **Indexes**: Optimized for common queries (spot allocation, availability checks)
- **Triggers**: Auto-update timestamps
- **Views**: Real-time parking lot status and active sessions
- **Constraints**: Data integrity and business rules

### Key Tables

#### parking_spots
```sql
CREATE TABLE parking_spots (
    id VARCHAR(50) PRIMARY KEY,
    spot_number INT NOT NULL,
    floor_number INT NOT NULL,
    spot_type VARCHAR(20) NOT NULL,
    is_available BOOLEAN DEFAULT true,
    current_vehicle_license_plate VARCHAR(50),
    CONSTRAINT unique_floor_spot UNIQUE(floor_number, spot_number)
);
```

#### parking_tickets
```sql
CREATE TABLE parking_tickets (
    ticket_id VARCHAR(50) PRIMARY KEY,
    vehicle_license_plate VARCHAR(50) NOT NULL,
    spot_id VARCHAR(50) NOT NULL,
    entry_time TIMESTAMP NOT NULL,
    exit_time TIMESTAMP,
    fee DECIMAL(10,2) DEFAULT 0.00,
    status VARCHAR(20) DEFAULT 'ACTIVE'
);
```

See [`database/schema.sql`](database/schema.sql) for the complete schema.

## 📚 API Reference

### ParkingService

#### `parkVehicle(licensePlate: string, vehicleType: VehicleType): Promise<ParkingTicket | null>`
Parks a vehicle and returns a ticket.

**Parameters:**
- `licensePlate`: Vehicle license plate number
- `vehicleType`: Type of vehicle (MOTORCYCLE, CAR, BUS)

**Returns:** ParkingTicket if successful, null if no spots available

---

#### `unparkVehicle(ticketId: string): Promise<ParkingTicket | null>`
Removes vehicle and calculates fee.

**Parameters:**
- `ticketId`: The parking ticket ID

**Returns:** ParkingTicket with calculated fee, null if not found

---

#### `getAvailability(): Object`
Gets current spot availability.

**Returns:**
```typescript
{
  compact: number,
  medium: number,
  large: number,
  total: number
}
```

---

#### `getParkingLotStatus(): Object`
Gets comprehensive parking lot status.

**Returns:**
```typescript
{
  name: string,
  totalFloors: number,
  availableSpots: { compact: number, medium: number, large: number },
  activeTickets: number
}
```

### FeeCalculationService

#### `calculateFee(ticket: ParkingTicket): number`
Calculates parking fee based on duration and vehicle type.

**Default Rates:**
- Motorcycle: $2/hour
- Car: $5/hour
- Bus: $10/hour

## ⚙️ Configuration

### Default Configuration

```typescript
{
  name: 'Smart Parking Lot',
  numberOfFloors: 3,
  spotsPerFloor: {
    COMPACT: 10,   // For motorcycles
    MEDIUM: 15,    // For cars
    LARGE: 5       // For buses
  }
}
```

**Total Capacity:** 90 spots (30 per floor × 3 floors)

## 📈 Scalability Considerations

### Current Implementation (In-Memory)
- ✅ Perfect for single-server deployments
- ✅ Fast performance (no database overhead)
- ✅ Simple testing and development
- ⚠️ Limited to single instance
- ⚠️ Data lost on restart

### Production Scalability

#### 1. **Database Integration**
Replace in-memory storage with PostgreSQL/MongoDB:
- Use provided schema in `database/schema.sql`
- Implement repository pattern for data access
- Add connection pooling for performance

#### 2. **Distributed Locking**
For multi-server deployments:
- Replace `async-mutex` with Redis-based locks
- Use distributed transactions
- Implement optimistic locking for spot allocation

#### 3. **Caching Layer**
Add Redis for frequently accessed data:
- Cache available spot counts
- Cache active tickets
- Invalidate on updates

#### 4. **Load Balancing**
- Deploy multiple application instances
- Use sticky sessions for ticket operations
- Implement health checks

#### 5. **Message Queue**
For asynchronous processing:
- Queue fee calculations
- Process analytics in background
- Send notifications

### Performance Optimizations

1. **Indexing**: Database indexes on frequently queried fields
2. **Connection Pooling**: Reuse database connections
3. **Batch Operations**: Bulk updates for availability
4. **Caching**: Redis for real-time availability
5. **Monitoring**: Add logging and metrics (Prometheus, Grafana)

## 🧪 Testing

The demo application tests:
- ✅ Vehicle parking and spot allocation
- ✅ Fee calculation for different durations
- ✅ Concurrent vehicle operations
- ✅ Edge cases (duplicate parking, full lot)
- ✅ Real-time availability updates

## 🔒 Concurrency Handling

The system uses **mutex locks** to ensure thread-safe operations:

```typescript
// Mutex ensures only one vehicle can be parked at a time
public async parkVehicle(...): Promise<ParkingTicket | null> {
  const release = await this.mutex.acquire();
  try {
    // Critical section - spot allocation
    return this.parkingLot.parkVehicle(vehicle);
  } finally {
    release();
  }
}
```

This prevents race conditions when multiple vehicles arrive simultaneously.

## 📝 License

ISC

## 👨‍💻 Author

Built with ❤️ as a comprehensive Low-Level Design example

---

## 🎯 Key Takeaways

This implementation demonstrates:
- ✅ **SOLID Principles**: Single responsibility, Open/closed, Dependency inversion
- ✅ **Design Patterns**: Singleton, Strategy, Repository, Factory
- ✅ **Clean Architecture**: Layered design with clear separation of concerns
- ✅ **Type Safety**: Full TypeScript with strict mode
- ✅ **Scalability**: Easy migration path to production database
- ✅ **Concurrency**: Thread-safe operations with mutex locks
- ✅ **Extensibility**: Easy to add new features (payment integration, reservations, etc.)

Perfect for understanding low-level system design and building production-ready backend systems! 🚀
