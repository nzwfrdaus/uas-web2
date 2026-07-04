const { prisma } = require('../config/database');

const getAllPayments = async (req, res, next) => {
  try {
    const { search, status, month, year, tenantId, sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 10 } = req.query;

    const where = {};
    if (status) where.status = status;
    if (month) where.month = month;
    if (year) where.year = parseInt(year);
    if (tenantId) where.tenantId = parseInt(tenantId);

    if (search) {
      where.tenant = {
        fullName: { contains: search, mode: 'insensitive' }
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          tenant: {
            select: {
              id: true,
              fullName: true,
              phone: true,
              room: {
                select: {
                  id: true,
                  roomNumber: true
                }
              }
            }
          }
        },
        skip,
        take,
        orderBy: { [sortBy]: sortOrder }
      }),
      prisma.payment.count({ where })
    ]);

    res.json({
      success: true,
      data: payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

const getPaymentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const payment = await prisma.payment.findUnique({
      where: { id: parseInt(id) },
      include: {
        tenant: {
          include: {
            room: {
              select: {
                id: true,
                roomNumber: true,
                type: true,
                price: true
              }
            }
          }
        }
      }
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    res.json({
      success: true,
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

const createPayment = async (req, res, next) => {
  try {
    const { tenantId, month, year, amount, paymentMethod, status, notes } = req.body;

    const tenant = await prisma.tenant.findUnique({
      where: { id: parseInt(tenantId) }
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found'
      });
    }

    const payment = await prisma.payment.create({
      data: {
        tenantId: parseInt(tenantId),
        month,
        year: parseInt(year),
        amount: parseFloat(amount),
        paymentMethod,
        status: status || 'paid',
        notes: notes || null
      },
      include: {
        tenant: {
          select: {
            id: true,
            fullName: true,
            room: {
              select: {
                id: true,
                roomNumber: true
              }
            }
          }
        }
      }
    });

    await prisma.activity.create({
      data: {
        action: 'CREATE',
        details: `Payment recorded for ${tenant.fullName} - ${month} ${year}`,
        entity: 'payment',
        entityId: payment.id,
        adminName: req.admin.name
      }
    });

    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

const updatePayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { tenantId, month, year, amount, paymentMethod, status, notes } = req.body;

    const payment = await prisma.payment.update({
      where: { id: parseInt(id) },
      data: {
        tenantId: tenantId ? parseInt(tenantId) : undefined,
        month: month || undefined,
        year: year ? parseInt(year) : undefined,
        amount: amount ? parseFloat(amount) : undefined,
        paymentMethod: paymentMethod || undefined,
        status: status || undefined,
        notes: notes !== undefined ? notes : undefined
      },
      include: {
        tenant: {
          select: {
            id: true,
            fullName: true
          }
        }
      }
    });

    await prisma.activity.create({
      data: {
        action: 'UPDATE',
        details: `Payment updated for ${payment.tenant.fullName}`,
        entity: 'payment',
        entityId: payment.id,
        adminName: req.admin.name
      }
    });

    res.json({
      success: true,
      message: 'Payment updated successfully',
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

const deletePayment = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.payment.delete({
      where: { id: parseInt(id) }
    });

    await prisma.activity.create({
      data: {
        action: 'DELETE',
        details: `Payment deleted`,
        entity: 'payment',
        entityId: parseInt(id),
        adminName: req.admin.name
      }
    });

    res.json({
      success: true,
      message: 'Payment deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

const getOutstandingPayments = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where: {
          OR: [
            { status: 'pending' },
            { status: 'overdue' }
          ]
        },
        include: {
          tenant: {
            select: {
              id: true,
              fullName: true,
              phone: true,
              room: {
                select: {
                  id: true,
                  roomNumber: true
                }
              }
            }
          }
        },
        skip,
        take,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.payment.count({
        where: {
          OR: [
            { status: 'pending' },
            { status: 'overdue' }
          ]
        }
      })
    ]);

    res.json({
      success: true,
      data: payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

const getTenantPaymentHistory = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const payments = await prisma.payment.findMany({
      where: { tenantId: parseInt(tenantId) },
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: {
          select: {
            id: true,
            fullName: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
  getOutstandingPayments,
  getTenantPaymentHistory
};
