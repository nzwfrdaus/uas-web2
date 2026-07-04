const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const hashedPassword = await bcrypt.hash('admin123', 12);

  const admin = await prisma.administrator.upsert({
    where: { email: 'admin@kosthub.com' },
    update: {},
    create: {
      name: 'Administrator',
      email: 'admin@kosthub.com',
      password: hashedPassword,
      role: 'admin'
    }
  });
  console.log('Admin created:', admin.email);

  const facilities = await Promise.all([
    prisma.facility.upsert({
      where: { name: 'Wi-Fi' },
      update: {},
      create: { name: 'Wi-Fi', description: 'High-speed internet access', icon: 'wifi' }
    }),
    prisma.facility.upsert({
      where: { name: 'Air Conditioning' },
      update: {},
      create: { name: 'Air Conditioning', description: 'Cooling system', icon: 'ac' }
    }),
    prisma.facility.upsert({
      where: { name: 'TV' },
      update: {},
      create: { name: 'TV', description: 'Television with cable channels', icon: 'tv' }
    }),
    prisma.facility.upsert({
      where: { name: 'Refrigerator' },
      update: {},
      create: { name: 'Refrigerator', description: 'Mini fridge', icon: 'fridge' }
    }),
    prisma.facility.upsert({
      where: { name: 'Wardrobe' },
      update: {},
      create: { name: 'Wardrobe', description: 'Storage closet', icon: 'wardrobe' }
    }),
    prisma.facility.upsert({
      where: { name: 'Desk & Chair' },
      update: {},
      create: { name: 'Desk & Chair', description: 'Work desk with chair', icon: 'desk' }
    }),
    prisma.facility.upsert({
      where: { name: 'Private Bathroom' },
      update: {},
      create: { name: 'Private Bathroom', description: 'En-suite bathroom', icon: 'bathroom' }
    }),
    prisma.facility.upsert({
      where: { name: 'Water Heater' },
      update: {},
      create: { name: 'Water Heater', description: 'Hot water supply', icon: 'heater' }
    })
  ]);
  console.log(`${facilities.length} facilities created`);

  const rooms = await Promise.all([
    prisma.room.upsert({
      where: { roomNumber: '101' },
      update: {},
      create: {
        roomNumber: '101',
        type: 'Standard',
        description: 'Comfortable single room with basic amenities',
        price: 1500000.00,
        status: 'occupied',
        floor: 1,
        size: '16m2',
        maxOccupancy: 1
      }
    }),
    prisma.room.upsert({
      where: { roomNumber: '102' },
      update: {},
      create: {
        roomNumber: '102',
        type: 'Standard',
        description: 'Cozy single room with city view',
        price: 1500000.00,
        status: 'available',
        floor: 1,
        size: '16m2',
        maxOccupancy: 1
      }
    }),
    prisma.room.upsert({
      where: { roomNumber: '103' },
      update: {},
      create: {
        roomNumber: '103',
        type: 'Deluxe',
        description: 'Spacious room with premium furnishings',
        price: 2200000.00,
        status: 'occupied',
        floor: 1,
        size: '24m2',
        maxOccupancy: 2
      }
    }),
    prisma.room.upsert({
      where: { roomNumber: '201' },
      update: {},
      create: {
        roomNumber: '201',
        type: 'Standard',
        description: 'Well-lit room on second floor',
        price: 1600000.00,
        status: 'available',
        floor: 2,
        size: '16m2',
        maxOccupancy: 1
      }
    }),
    prisma.room.upsert({
      where: { roomNumber: '202' },
      update: {},
      create: {
        roomNumber: '202',
        type: 'Deluxe',
        description: 'Premium room with balcony access',
        price: 2500000.00,
        status: 'occupied',
        floor: 2,
        size: '28m2',
        maxOccupancy: 2
      }
    }),
    prisma.room.upsert({
      where: { roomNumber: '203' },
      update: {},
      create: {
        roomNumber: '203',
        type: 'Suite',
        description: 'Luxury suite with living area',
        price: 3500000.00,
        status: 'available',
        floor: 2,
        size: '36m2',
        maxOccupancy: 2
      }
    }),
    prisma.room.upsert({
      where: { roomNumber: '301' },
      update: {},
      create: {
        roomNumber: '301',
        type: 'Standard',
        description: 'Quiet room on top floor',
        price: 1700000.00,
        status: 'available',
        floor: 3,
        size: '16m2',
        maxOccupancy: 1
      }
    }),
    prisma.room.upsert({
      where: { roomNumber: '302' },
      update: {},
      create: {
        roomNumber: '302',
        type: 'Deluxe',
        description: 'Elegant room with panoramic view',
        price: 2800000.00,
        status: 'occupied',
        floor: 3,
        size: '26m2',
        maxOccupancy: 2
      }
    }),
    prisma.room.upsert({
      where: { roomNumber: '303' },
      update: {},
      create: {
        roomNumber: '303',
        type: 'Standard',
        description: 'Under renovation',
        price: 2000000.00,
        status: 'maintenance',
        floor: 3,
        size: '20m2',
        maxOccupancy: 1
      }
    })
  ]);
  console.log(`${rooms.length} rooms created`);

  const roomFacilities = [
    { roomId: 1, facilityId: 1 }, { roomId: 1, facilityId: 3 }, { roomId: 1, facilityId: 5 }, { roomId: 1, facilityId: 6 },
    { roomId: 2, facilityId: 1 }, { roomId: 2, facilityId: 3 }, { roomId: 2, facilityId: 5 }, { roomId: 2, facilityId: 6 },
    { roomId: 3, facilityId: 1 }, { roomId: 3, facilityId: 2 }, { roomId: 3, facilityId: 3 }, { roomId: 3, facilityId: 4 }, { roomId: 3, facilityId: 5 }, { roomId: 3, facilityId: 6 }, { roomId: 3, facilityId: 7 },
    { roomId: 4, facilityId: 1 }, { roomId: 4, facilityId: 3 }, { roomId: 4, facilityId: 5 }, { roomId: 4, facilityId: 6 },
    { roomId: 5, facilityId: 1 }, { roomId: 5, facilityId: 2 }, { roomId: 5, facilityId: 3 }, { roomId: 5, facilityId: 4 }, { roomId: 5, facilityId: 5 }, { roomId: 5, facilityId: 6 }, { roomId: 5, facilityId: 7 }, { roomId: 5, facilityId: 8 },
    { roomId: 6, facilityId: 1 }, { roomId: 6, facilityId: 2 }, { roomId: 6, facilityId: 3 }, { roomId: 6, facilityId: 4 }, { roomId: 6, facilityId: 5 }, { roomId: 6, facilityId: 6 }, { roomId: 6, facilityId: 7 }, { roomId: 6, facilityId: 8 },
    { roomId: 7, facilityId: 1 }, { roomId: 7, facilityId: 3 }, { roomId: 7, facilityId: 5 }, { roomId: 7, facilityId: 6 },
    { roomId: 8, facilityId: 1 }, { roomId: 8, facilityId: 2 }, { roomId: 8, facilityId: 3 }, { roomId: 8, facilityId: 4 }, { roomId: 8, facilityId: 5 }, { roomId: 8, facilityId: 6 }, { roomId: 8, facilityId: 7 }, { roomId: 8, facilityId: 8 },
  ];

  for (const rf of roomFacilities) {
    await prisma.roomFacility.upsert({
      where: {
        roomId_facilityId: {
          roomId: rf.roomId,
          facilityId: rf.facilityId
        }
      },
      update: {},
      create: rf
    });
  }
  console.log(`${roomFacilities.length} room-facility assignments created`);

  const tenantData = [
    {
      fullName: 'Ahmad Rizky',
      email: 'ahmad.rizky@email.com',
      phone: '081234567890',
      gender: 'male',
      occupation: 'Software Engineer',
      address: 'Jl. Mawar No. 12, Jakarta',
      emergencyName: 'Budi Rizky',
      emergencyPhone: '081234567891',
      checkInDate: new Date('2024-01-15'),
      roomId: 1,
      status: 'active'
    },
    {
      fullName: 'Siti Nurhaliza',
      email: 'siti.nur@email.com',
      phone: '082345678901',
      gender: 'female',
      occupation: 'Graphic Designer',
      address: 'Jl. Melati No. 45, Bandung',
      emergencyName: 'Rina Nurhaliza',
      emergencyPhone: '082345678902',
      checkInDate: new Date('2024-02-01'),
      roomId: 3,
      status: 'active'
    },
    {
      fullName: 'Budi Santoso',
      email: 'budi.santoso@email.com',
      phone: '083456789012',
      gender: 'male',
      occupation: 'Marketing Manager',
      address: 'Jl. Anggrek No. 78, Surabaya',
      emergencyName: 'Dewi Santoso',
      emergencyPhone: '083456789013',
      checkInDate: new Date('2024-02-10'),
      roomId: 3,
      status: 'active'
    },
    {
      fullName: 'Dewi Lestari',
      email: 'dewi.lestari@email.com',
      phone: '084567890123',
      gender: 'female',
      occupation: 'Content Writer',
      address: 'Jl. Kenanga No. 23, Yogyakarta',
      emergencyName: 'Ari Lestari',
      emergencyPhone: '084567890124',
      checkInDate: new Date('2024-03-01'),
      roomId: 5,
      status: 'active'
    },
    {
      fullName: 'Eko Prasetyo',
      email: 'eko.pras@email.com',
      phone: '085678901234',
      gender: 'male',
      occupation: 'Data Analyst',
      address: 'Jl. Cempaka No. 56, Semarang',
      emergencyName: 'Fitri Prasetyo',
      emergencyPhone: '085678901235',
      checkInDate: new Date('2024-03-15'),
      roomId: 8,
      status: 'active'
    }
  ];

  const createdTenants = [];
  for (const t of tenantData) {
    const tenant = await prisma.tenant.create({ data: t });
    createdTenants.push(tenant);
  }
  console.log(`${createdTenants.length} tenants created`);

  const now = new Date();
  const currentMonth = now.toLocaleString('default', { month: 'long' });

  const paymentData = [
    { tenantId: createdTenants[0].id, month: 'January', year: 2024, amount: 1500000.00, paymentMethod: 'Bank Transfer', status: 'paid', notes: 'First payment' },
    { tenantId: createdTenants[0].id, month: 'February', year: 2024, amount: 1500000.00, paymentMethod: 'Bank Transfer', status: 'paid' },
    { tenantId: createdTenants[0].id, month: 'March', year: 2024, amount: 1500000.00, paymentMethod: 'Cash', status: 'paid' },
    { tenantId: createdTenants[0].id, month: 'April', year: 2024, amount: 1500000.00, paymentMethod: 'Bank Transfer', status: 'paid' },
    { tenantId: createdTenants[0].id, month: 'May', year: 2024, amount: 1500000.00, paymentMethod: 'Bank Transfer', status: 'paid' },
    { tenantId: createdTenants[0].id, month: currentMonth, year: 2024, amount: 1500000.00, paymentMethod: 'Bank Transfer', status: 'paid' },
    { tenantId: createdTenants[1].id, month: 'February', year: 2024, amount: 2200000.00, paymentMethod: 'Bank Transfer', status: 'paid', notes: 'Deposit included' },
    { tenantId: createdTenants[1].id, month: 'March', year: 2024, amount: 2200000.00, paymentMethod: 'Cash', status: 'paid' },
    { tenantId: createdTenants[1].id, month: 'April', year: 2024, amount: 2200000.00, paymentMethod: 'Bank Transfer', status: 'paid' },
    { tenantId: createdTenants[1].id, month: currentMonth, year: 2024, amount: 2200000.00, paymentMethod: 'Bank Transfer', status: 'pending' },
    { tenantId: createdTenants[2].id, month: 'February', year: 2024, amount: 2200000.00, paymentMethod: 'Bank Transfer', status: 'paid' },
    { tenantId: createdTenants[2].id, month: 'March', year: 2024, amount: 2200000.00, paymentMethod: 'Bank Transfer', status: 'paid' },
    { tenantId: createdTenants[2].id, month: 'April', year: 2024, amount: 2200000.00, paymentMethod: 'Cash', status: 'paid' },
    { tenantId: createdTenants[2].id, month: currentMonth, year: 2024, amount: 2200000.00, paymentMethod: 'Bank Transfer', status: 'overdue' },
    { tenantId: createdTenants[3].id, month: 'March', year: 2024, amount: 2500000.00, paymentMethod: 'Bank Transfer', status: 'paid' },
    { tenantId: createdTenants[3].id, month: 'April', year: 2024, amount: 2500000.00, paymentMethod: 'Bank Transfer', status: 'paid' },
    { tenantId: createdTenants[3].id, month: currentMonth, year: 2024, amount: 2500000.00, paymentMethod: 'Cash', status: 'paid' },
    { tenantId: createdTenants[4].id, month: 'March', year: 2024, amount: 2800000.00, paymentMethod: 'Bank Transfer', status: 'paid' },
    { tenantId: createdTenants[4].id, month: 'April', year: 2024, amount: 2800000.00, paymentMethod: 'Bank Transfer', status: 'paid' },
    { tenantId: createdTenants[4].id, month: currentMonth, year: 2024, amount: 2800000.00, paymentMethod: 'Bank Transfer', status: 'paid' },
  ];

  for (const p of paymentData) {
    await prisma.payment.create({ data: p });
  }
  console.log(`${paymentData.length} payments created`);

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
