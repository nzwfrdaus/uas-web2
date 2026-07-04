const { prisma } = require('../config/database');

const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const currentMonth = now.toLocaleString('default', { month: 'long' });
    const currentYear = now.getFullYear();

    const [
      totalRooms,
      availableRooms,
      occupiedRooms,
      maintenanceRooms,
      totalTenants,
      activeTenants,
      checkedOutTenants,
      totalFacilities,
      totalPayments,
      monthlyRevenue,
      outstandingPayments,
      recentPayments,
      recentTenants,
      monthlyRevenueData,
      occupancyData
    ] = await Promise.all([
      prisma.room.count(),
      prisma.room.count({ where: { status: 'available' } }),
      prisma.room.count({ where: { status: 'occupied' } }),
      prisma.room.count({ where: { status: 'maintenance' } }),
      prisma.tenant.count(),
      prisma.tenant.count({ where: { status: 'active' } }),
      prisma.tenant.count({ where: { status: 'checked_out' } }),
      prisma.facility.count(),
      prisma.payment.count(),
      prisma.payment.aggregate({
        where: {
          status: 'paid',
          month: currentMonth,
          year: currentYear
        },
        _sum: { amount: true }
      }),
      prisma.payment.count({
        where: {
          OR: [
            { status: 'pending' },
            { status: 'overdue' }
          ]
        }
      }),
      prisma.payment.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          tenant: {
            select: {
              id: true,
              fullName: true,
              room: {
                select: { roomNumber: true }
              }
            }
          }
        }
      }),
      prisma.tenant.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          room: {
            select: { roomNumber: true, type: true }
          }
        }
      }),
      getMonthlyRevenueData(),
      getOccupancyData()
    ]);

    const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    res.json({
      success: true,
      data: {
        stats: {
          totalRooms,
          availableRooms,
          occupiedRooms,
          maintenanceRooms,
          totalTenants,
          activeTenants,
          checkedOutTenants,
          totalFacilities,
          totalPayments,
          monthlyRevenue: monthlyRevenue._sum.amount || 0,
          outstandingPayments,
          occupancyRate
        },
        recentPayments,
        recentTenants,
        monthlyRevenueData,
        occupancyData
      }
    });
  } catch (error) {
    next(error);
  }
};

async function getMonthlyRevenueData() {
  const months = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      month: d.toLocaleString('default', { month: 'short' }),
      year: d.getFullYear(),
      fullMonth: d.toLocaleString('default', { month: 'long' })
    });
  }

  const revenueData = await Promise.all(
    months.map(async (m) => {
      const result = await prisma.payment.aggregate({
        where: {
          status: 'paid',
          month: m.fullMonth,
          year: m.year
        },
        _sum: { amount: true }
      });
      return {
        name: m.month,
        revenue: parseFloat(result._sum.amount || 0)
      };
    })
  );

  return revenueData;
}

async function getOccupancyData() {
  const roomTypes = await prisma.room.groupBy({
    by: ['type'],
    _count: { id: true },
    where: { status: 'occupied' }
  });

  const totalByType = await prisma.room.groupBy({
    by: ['type'],
    _count: { id: true }
  });

  return roomTypes.map(rt => {
    const total = totalByType.find(t => t.type === rt.type);
    return {
      name: rt.type,
      occupied: rt._count.id,
      total: total ? total._count.id : 0
    };
  });
}

const getRecentActivities = async (req, res, next) => {
  try {
    const activities = await prisma.activity.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: activities
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getRecentActivities
};
