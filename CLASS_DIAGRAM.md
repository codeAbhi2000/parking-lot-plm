# Class Diagram - Smart Parking Lot System

```mermaid
classDiagram
    %% Core Domain Models
    class ParkingLot {
        -static instance: ParkingLot
        -name: string
        -floors: Map~number, ParkingFloor~
        -activeTickets: Map~string, ParkingTicket~
        -ticketsByVehicle: Map~string, ParkingTicket~
        -constructor(name: string)
        +static getInstance(name?: string): ParkingLot
        +addFloor(floor: ParkingFloor): void
        +getFloor(floorNumber: number): ParkingFloor
        +getAllFloors(): ParkingFloor[]
        +findAvailableSpot(vehicleType: VehicleType): ParkingSpot
        +parkVehicle(vehicle: Vehicle): ParkingTicket
        +unparkVehicle(ticketId: string): ParkingTicket
        +getAvailability(): Object
        +getStatus(): Object
    }

    class ParkingFloor {
        -floorNumber: number
        -parkingSpots: Map~string, ParkingSpot~
        -availableSpotsByType: Map~SpotType, number~
        +constructor(floorNumber: number)
        +addParkingSpot(spot: ParkingSpot): void
        +findAvailableSpot(spotType: SpotType): ParkingSpot
        +getAvailableSpots(spotType: SpotType): number
        +updateAvailability(spotType: SpotType, isAvailable: boolean): void
    }

    class ParkingSpot {
        -id: string
        -spotNumber: number
        -floorNumber: number
        -spotType: SpotType
        -isAvailable: boolean
        -currentVehicle: Vehicle | null
        +constructor(id, spotNumber, floor, type)
        +assignVehicle(vehicle: Vehicle): boolean
        +removeVehicle(): Vehicle | null
        +getIsAvailable(): boolean
        +getSpotType(): SpotType
    }

    class Vehicle {
        -licensePlate: string
        -vehicleType: VehicleType
        -entryTime: Date
        +constructor(plate, type)
        +getLicensePlate(): string
        +getVehicleType(): VehicleType
    }

    class ParkingTicket {
        -ticketId: string
        -vehicle: Vehicle
        -parkingSpot: ParkingSpot
        -entryTime: Date
        -exitTime: Date | null
        -fee: number
        -status: TicketStatus
        +constructor(id, vehicle, spot)
        +getParkingDurationInHours(): number
        +setExitTime(time: Date): void
        +setFee(fee: number): void
    }

    %% Enums
    class VehicleType {
        <<enumeration>>
        MOTORCYCLE
        CAR
        BUS
    }

    class SpotType {
        <<enumeration>>
        COMPACT
        MEDIUM
        LARGE
    }

    class TicketStatus {
        <<enumeration>>
        ACTIVE
        PAID
        CANCELLED
    }

    %% Services & Interfaces
    class ParkingService {
        -parkingLot: ParkingLot
        -feeCalculationService: FeeCalculationService
        -mutex: Mutex
        +constructor(parkingLot, feeService)
        +parkVehicle(plate, type): Promise~ParkingTicket~
        +unparkVehicle(ticketId): Promise~ParkingTicket~
        +getAvailability(): Object
    }

    class FeeCalculationService {
        -strategy: FeeCalculationServiceStrategy
        +constructor(strategy)
        +calculateFee(ticket: ParkingTicket): number
        +setStrategy(strategy): void
    }

    class FeeCalculationStrategy {
        <<interface>>
        +calculateFee(vehicleType: VehicleType, hours: number): number
    }

    class HourlyRateFeeStrategy {
        -rates: Map~VehicleType, number~
        +calculateFee(vehicleType: VehicleType, hours: number): number
    }

    class ParkingLotInitializer {
        +static initialize(config): ParkingLot
    }

    %% Relationships
    ParkingLot *-- "1..*" ParkingFloor : Composition
    ParkingFloor *-- "1..*" ParkingSpot : Composition
    
    ParkingSpot o-- "0..1" Vehicle : Aggregation (holds)
    ParkingTicket --> Vehicle : References
    ParkingTicket --> ParkingSpot : References
    
    ParkingService --> ParkingLot : Uses
    ParkingService --> FeeCalculationService : Uses
    ParkingService --> ParkingTicket : Creates
    
    FeeCalculationService o-- FeeCalculationStrategy : Strategy
    HourlyRateFeeStrategy ..|> FeeCalculationStrategy : Implements
    
    Vehicle --> VehicleType : Has Type
    ParkingSpot --> SpotType : Has Type
    ParkingTicket --> TicketStatus : Has Status
    
    ParkingLotInitializer ..> ParkingLot : Creates
```

## Relationship Legend

- **Composition (`*--`)**: Strong "Has-A" relationship. Example: `ParkingLot` completely owns `ParkingFloor`. If Lot is destroyed, Floors are destroyed.
- **Aggregation (`o--`)**: Weak "Has-A" relationship. Example: `ParkingSpot` holds a `Vehicle`, but `Vehicle` exists independently.
- **Association (`-->`)**: "Uses" or "References" relationship. Example: `ParkingTicket` knows about `Vehicle`.
- **Implementation (`..|>`)**: Class implements interface.
- **Dependency (`..>`)**: Class creates or depends on another.
