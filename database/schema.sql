-- ============================================
-- SMART PARKING LOT SYSTEM - DATABASE SCHEMA
-- ============================================

-- This schema is designed for a production-ready parking lot management system
-- It supports PostgreSQL but can be adapted for other relational databases

-- ============================================
-- TABLE: vehicles
-- Stores information about vehicles
-- ============================================
CREATE TABLE vehicles (
    license_plate VARCHAR(50) PRIMARY KEY,
    vehicle_type VARCHAR(20) NOT NULL CHECK (vehicle_type IN ('MOTORCYCLE', 'CAR', 'BUS')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster vehicle type queries
CREATE INDEX idx_vehicles_type ON vehicles(vehicle_type);

-- ============================================
-- TABLE: parking_spots
-- Stores information about parking spots
-- ============================================
CREATE TABLE parking_spots (
    id VARCHAR(50) PRIMARY KEY,
    spot_number INT NOT NULL,
    floor_number INT NOT NULL,
    spot_type VARCHAR(20) NOT NULL CHECK (spot_type IN ('COMPACT', 'MEDIUM', 'LARGE')),
    is_available BOOLEAN DEFAULT true,
    current_vehicle_license_plate VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Ensure unique spot number per floor
    CONSTRAINT unique_floor_spot UNIQUE(floor_number, spot_number),
    
    -- Foreign key to vehicles table
    CONSTRAINT fk_current_vehicle 
        FOREIGN KEY (current_vehicle_license_plate) 
        REFERENCES vehicles(license_plate) 
        ON DELETE SET NULL
);

-- Composite index for efficient spot allocation queries
CREATE INDEX idx_spots_availability ON parking_spots(floor_number, spot_type, is_available);

-- Index for finding spots by type
CREATE INDEX idx_spots_type ON parking_spots(spot_type, is_available);

-- ============================================
-- TABLE: parking_tickets
-- Stores parking transaction records
-- ============================================
CREATE TABLE parking_tickets (
    ticket_id VARCHAR(50) PRIMARY KEY,
    vehicle_license_plate VARCHAR(50) NOT NULL,
    spot_id VARCHAR(50) NOT NULL,
    entry_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    exit_time TIMESTAMP,
    fee DECIMAL(10,2) DEFAULT 0.00,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAID', 'CANCELLED')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT fk_ticket_vehicle 
        FOREIGN KEY (vehicle_license_plate) 
        REFERENCES vehicles(license_plate) 
        ON DELETE CASCADE,
    
    CONSTRAINT fk_ticket_spot 
        FOREIGN KEY (spot_id) 
        REFERENCES parking_spots(id) 
        ON DELETE CASCADE,
    
    -- Ensure exit time is after entry time
    CONSTRAINT check_exit_after_entry 
        CHECK (exit_time IS NULL OR exit_time >= entry_time)
);

-- Index for active tickets
CREATE INDEX idx_tickets_status ON parking_tickets(status);

-- Index for vehicle lookup
CREATE INDEX idx_tickets_vehicle ON parking_tickets(vehicle_license_plate);

-- Index for time-based queries
CREATE INDEX idx_tickets_entry_time ON parking_tickets(entry_time);
CREATE INDEX idx_tickets_exit_time ON parking_tickets(exit_time);

-- ============================================
-- TABLE: parking_floors
-- Stores information about parking floors
-- ============================================
CREATE TABLE parking_floors (
    floor_number INT PRIMARY KEY,
    total_spots INT DEFAULT 0,
    available_compact_spots INT DEFAULT 0,
    available_medium_spots INT DEFAULT 0,
    available_large_spots INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE: fee_configuration
-- Stores pricing configuration
-- ============================================
CREATE TABLE fee_configuration (
    id SERIAL PRIMARY KEY,
    vehicle_type VARCHAR(20) NOT NULL UNIQUE CHECK (vehicle_type IN ('MOTORCYCLE', 'CAR', 'BUS')),
    hourly_rate DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default fee configuration
INSERT INTO fee_configuration (vehicle_type, hourly_rate) VALUES
    ('MOTORCYCLE', 2.00),
    ('CAR', 5.00),
    ('BUS', 10.00);

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables
CREATE TRIGGER update_vehicles_updated_at BEFORE UPDATE ON vehicles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_parking_spots_updated_at BEFORE UPDATE ON parking_spots
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_parking_tickets_updated_at BEFORE UPDATE ON parking_tickets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_parking_floors_updated_at BEFORE UPDATE ON parking_floors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fee_configuration_updated_at BEFORE UPDATE ON fee_configuration
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- VIEWS
-- ============================================

-- View for current parking lot status
CREATE OR REPLACE VIEW parking_lot_status AS
SELECT 
    COUNT(DISTINCT ps.floor_number) as total_floors,
    COUNT(ps.id) as total_spots,
    SUM(CASE WHEN ps.is_available THEN 1 ELSE 0 END) as available_spots,
    SUM(CASE WHEN ps.spot_type = 'COMPACT' AND ps.is_available THEN 1 ELSE 0 END) as available_compact,
    SUM(CASE WHEN ps.spot_type = 'MEDIUM' AND ps.is_available THEN 1 ELSE 0 END) as available_medium,
    SUM(CASE WHEN ps.spot_type = 'LARGE' AND ps.is_available THEN 1 ELSE 0 END) as available_large,
    COUNT(DISTINCT pt.ticket_id) as active_tickets
FROM parking_spots ps
LEFT JOIN parking_tickets pt ON pt.status = 'ACTIVE';

-- View for active parking sessions
CREATE OR REPLACE VIEW active_parking_sessions AS
SELECT 
    pt.ticket_id,
    pt.vehicle_license_plate,
    v.vehicle_type,
    ps.floor_number,
    ps.spot_number,
    ps.spot_type,
    pt.entry_time,
    EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - pt.entry_time)) / 3600 as hours_parked,
    fc.hourly_rate,
    CEIL(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - pt.entry_time)) / 3600) * fc.hourly_rate as current_fee
FROM parking_tickets pt
JOIN vehicles v ON pt.vehicle_license_plate = v.license_plate
JOIN parking_spots ps ON pt.spot_id = ps.id
JOIN fee_configuration fc ON v.vehicle_type = fc.vehicle_type
WHERE pt.status = 'ACTIVE';

-- ============================================
-- SAMPLE QUERIES
-- ============================================

-- Find available spots for a specific vehicle type
-- SELECT * FROM parking_spots 
-- WHERE is_available = true 
-- AND spot_type = 'MEDIUM' 
-- ORDER BY floor_number, spot_number 
-- LIMIT 1;

-- Get parking lot status
-- SELECT * FROM parking_lot_status;

-- Get all active parking sessions
-- SELECT * FROM active_parking_sessions;

-- Get revenue for a specific date
-- SELECT 
--     DATE(exit_time) as date,
--     SUM(fee) as total_revenue,
--     COUNT(*) as total_transactions
-- FROM parking_tickets
-- WHERE status = 'PAID' 
-- AND exit_time >= '2025-01-01' 
-- AND exit_time < '2025-01-02'
-- GROUP BY DATE(exit_time);
