
-- Drop the foreign key constraint so we can have seed/system vehicles
ALTER TABLE vehicles DROP CONSTRAINT IF EXISTS vehicles_vendor_id_fkey;

-- Insert seed vehicles with a placeholder vendor_id
INSERT INTO vehicles (name, category, price_per_day, seats, transmission, fuel_type, vendor_id, description, image_url) VALUES
('Honda Civic', 'Sedan', 6000, 5, 'Automatic', 'Petrol', '00000000-0000-0000-0000-000000000001', 'Stylish and comfortable sedan perfect for city and highway drives.', 'https://images.unsplash.com/photo-1606611013004-1e0e39bf7e78?w=800'),
('Toyota Corolla', 'Sedan', 6000, 5, 'Automatic', 'Petrol', '00000000-0000-0000-0000-000000000001', 'Reliable and fuel-efficient sedan for everyday travel.', 'https://images.unsplash.com/photo-1623869675781-80aa31012a5a?w=800'),
('Honda City', 'Sedan', 6000, 5, 'Manual', 'Petrol', '00000000-0000-0000-0000-000000000001', 'Compact sedan with premium features and great mileage.', 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=800'),
('Kia Sportage', 'SUV', 15000, 5, 'Automatic', 'Diesel', '00000000-0000-0000-0000-000000000001', 'Powerful SUV built for mountain roads and off-road adventures.', 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800'),
('Toyota Fortuner', 'SUV', 15000, 7, 'Automatic', 'Diesel', '00000000-0000-0000-0000-000000000001', 'Premium 7-seater SUV for family trips across Azad Kashmir.', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800'),
('Toyota Hilux Revo', 'SUV', 15000, 5, 'Manual', 'Diesel', '00000000-0000-0000-0000-000000000001', 'Rugged pickup truck perfect for mountain terrain.', 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800'),
('Suzuki Alto', 'Hatchback', 4000, 4, 'Manual', 'Petrol', '00000000-0000-0000-0000-000000000001', 'Economical hatchback for budget-friendly city commutes.', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0afa?w=800'),
('Suzuki Cultus', 'Hatchback', 4000, 5, 'Manual', 'Petrol', '00000000-0000-0000-0000-000000000001', 'Popular hatchback with excellent fuel economy.', 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800'),
('Toyota Hiace', 'Van', 12000, 12, 'Manual', 'Diesel', '00000000-0000-0000-0000-000000000001', 'Spacious van for group travel and tours.', 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=800'),
('Mercedes E-Class', 'Luxury', 25000, 5, 'Automatic', 'Petrol', '00000000-0000-0000-0000-000000000001', 'Luxury executive sedan for VIP travel.', 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800');
