const { prisma } = require('../config/database');

const getMonthlyRevenue = async (req, res, next) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const revenueByMonth = await Promise.all(
      months.map(async (month, index) => {
        const [paidResult, pendingResult, overdueResult] = await Promise.all([
          prisma.payment.aggregate({
            where: { status: 'paid', month, year: parseInt(year) },
            _sum: { amount: true },
            _count: { id: true }
          }),
          prisma.payment.aggregate({
            where: { status: 'pending', month, year: parseInt(year) },
            _sum: { amount: true },
            _count: { id: true }
          }),
          prisma.payment.aggregate({
            where: { status: 'overdue', month, year: parseInt(year) },
            _sum: { amount: true },
            _count: { id: true }
          })
        ]);

        return {
          month,
          monthShort: month.substring(0, 3),
          paid: parseFloat(paidResult._sum.amount || 0),
          pending: parseFloat(pendingResult._sum.amount || 0),
          overdue: parseFloat(overdueResult._sum.amount || 0),
          paidCount: paidResult._count.id,
          pendingCount: pendingResult._count.id,
          overdueCount: overdueResult._count.id
        };
      })
    );

    res.json({
      success: true,
      data: revenueByMonth
    });
  } catch (error) {
    next(error);
  }
};

const getOccupancyRate = async (req, res, next) => {
  try {
    const rooms = await prisma.room.findMany({
      include: {
        _count: {
          select: { tenants: true }
        },
        tenants: {
          where: { status: 'active' },
          select: { id: true, fullName: true, checkInDate: true }
        }
      }
    });

    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
    const availableRooms = rooms.filter(r => r.status === 'available').length;
    const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length;

    const byType = {};
    rooms.forEach(room => {
      if (!byType[room.type]) {
        byType[room.type] = { total: 0, occupied: 0, available: 0 };
      }
      byType[room.type].total++;
      if (room.status === 'occupied') {
        byType[room.type].occupied++;
      } else if (room.status === 'available') {
        byType[room.type].available++;
      }
    });

    const byFloor = {};
    rooms.forEach(room => {
      if (!byFloor[room.floor]) {
        byFloor[room.floor] = { total: 0, occupied: 0, available: 0 };
      }
      byFloor[room.floor].total++;
      if (room.status === 'occupied') {
        byFloor[room.floor].occupied++;
      } else if (room.status === 'available') {
        byFloor[room.floor].available++;
      }
    });

    res.json({
      success: true,
      data: {
        overview: {
          totalRooms,
          occupiedRooms,
          availableRooms,
          maintenanceRooms,
          occupancyRate: totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0
        },
        byType: Object.entries(byType).map(([type, data]) => ({
          type,
          ...data,
          rate: data.total > 0 ? Math.round((data.occupied / data.total) * 100) : 0
        })),
        byFloor: Object.entries(byFloor).map(([floor, data]) => ({
          floor: parseInt(floor),
          ...data,
          rate: data.total > 0 ? Math.round((data.occupied / data.total) * 100) : 0
        })),
        roomDetails: rooms.map(r => ({
          id: r.id,
          roomNumber: r.roomNumber,
          type: r.type,
          status: r.status,
          floor: r.floor,
          maxOccupancy: r.maxOccupancy,
          currentOccupancy: r._count.tenants,
          tenants: r.tenants
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

const getPaymentSummary = async (req, res, next) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const [paymentStats, methodBreakdown, tenantPayments] = await Promise.all([
      prisma.payment.groupBy({
        by: ['status'],
        where: { year: parseInt(year) },
        _sum: { amount: true },
        _count: { id: true }
      }),
      prisma.payment.groupBy({
        by: ['paymentMethod'],
        where: { year: parseInt(year), status: 'paid' },
        _sum: { amount: true },
        _count: { id: true }
      }),
      prisma.tenant.findMany({
        where: { status: 'active' },
        include: {
          room: { select: { roomNumber: true } },
          payments: {
            where: { year: parseInt(year) },
            orderBy: { createdAt: 'desc' }
          }
        }
      })
    ]);

    const totalCollected = paymentStats
      .filter(s => s.status === 'paid')
      .reduce((sum, s) => sum + parseFloat(s._sum.amount || 0), 0);

    const totalPending = paymentStats
      .filter(s => s.status === 'pending')
      .reduce((sum, s) => sum + parseFloat(s._sum.amount || 0), 0);

    const totalOverdue = paymentStats
      .filter(s => s.status === 'overdue')
      .reduce((sum, s) => sum + parseFloat(s._sum.amount || 0), 0);

    res.json({
      success: true,
      data: {
        totalCollected,
        totalPending,
        totalOverdue,
        statusBreakdown: paymentStats.map(s => ({
          status: s.status,
          count: s._count.id,
          amount: parseFloat(s._sum.amount || 0)
        })),
        methodBreakdown: methodBreakdown.map(m => ({
          method: m.paymentMethod,
          count: m._count.id,
          amount: parseFloat(m._sum.amount || 0)
        })),
        tenantPayments: tenantPayments.map(t => ({
          id: t.id,
          name: t.fullName,
          room: t.room.roomNumber,
          totalPaid: t.payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + parseFloat(p.amount), 0),
          totalPending: t.payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + parseFloat(p.amount), 0),
          paymentCount: t.payments.length
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

const getTenantList = async (req, res, next) => {
  try {
    const { status = 'active' } = req.query;

    const tenants = await prisma.tenant.findMany({
      where: { status },
      include: {
        room: {
          select: {
            roomNumber: true,
            type: true,
            price: true
          }
        },
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            status: true,
            month: true,
            year: true,
            amount: true
          }
        }
      },
      orderBy: { checkInDate: 'desc' }
    });

    res.json({
      success: true,
      data: tenants
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMonthlyRevenue,
  getOccupancyRate,
  getPaymentSummary,
  getTenantList
};
