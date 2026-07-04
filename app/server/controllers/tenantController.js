const { prisma } = require('../config/database');

const getAllTenants = async (req, res, next) => {
  try {
    const { search, status, roomId, sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 10 } = req.query;

    const where = {};
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (status) where.status = status;
    if (roomId) where.roomId = parseInt(roomId);

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [tenants, total] = await Promise.all([
      prisma.tenant.findMany({
        where,
        include: {
          room: {
            select: {
              id: true,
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
              year: true
            }
          }
        },
        skip,
        take,
        orderBy: { [sortBy]: sortOrder }
      }),
      prisma.tenant.count({ where })
    ]);

    res.json({
      success: true,
      data: tenants,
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

const getTenantById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const tenant = await prisma.tenant.findUnique({
      where: { id: parseInt(id) },
      include: {
        room: {
          include: {
            facilities: {
              include: { facility: true }
            }
          }
        },
        payments: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found'
      });
    }

    res.json({
      success: true,
      data: tenant
    });
  } catch (error) {
    next(error);
  }
};

const createTenant = async (req, res, next) => {
  try {
    const { fullName, email, phone, gender, occupation, address, emergencyName, emergencyPhone, checkInDate, roomId } = req.body;

    const room = await prisma.room.findUnique({
      where: { id: parseInt(roomId) },
      include: {
        _count: {
          select: { tenants: true }
        }
      }
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Selected room not found'
      });
    }

    if (room._count.tenants >= room.maxOccupancy) {
      return res.status(400).json({
        success: false,
        message: 'Selected room is already at full capacity'
      });
    }

    const tenant = await prisma.tenant.create({
      data: {
        fullName,
        email: email || null,
        phone,
        gender,
        occupation: occupation || null,
        address: address || null,
        emergencyName: emergencyName || null,
        emergencyPhone: emergencyPhone || null,
        checkInDate: new Date(checkInDate),
        roomId: parseInt(roomId),
        status: 'active'
      },
      include: {
        room: {
          select: {
            id: true,
            roomNumber: true,
            type: true
          }
        }
      }
    });

    if (room._count.tenants + 1 >= room.maxOccupancy) {
      await prisma.room.update({
        where: { id: room.id },
        data: { status: 'occupied' }
      });
    }

    await prisma.activity.create({
      data: {
        action: 'CREATE',
        details: `Tenant ${tenant.fullName} assigned to room ${room.roomNumber}`,
        entity: 'tenant',
        entityId: tenant.id,
        adminName: req.admin.name
      }
    });

    res.status(201).json({
      success: true,
      message: 'Tenant created and assigned to room successfully',
      data: tenant
    });
  } catch (error) {
    next(error);
  }
};

const updateTenant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fullName, email, phone, gender, occupation, address, emergencyName, emergencyPhone, checkInDate, roomId, status } = req.body;

    const existingTenant = await prisma.tenant.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingTenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found'
      });
    }

    let newRoomId = existingTenant.roomId;
    if (roomId && parseInt(roomId) !== existingTenant.roomId) {
      const newRoom = await prisma.room.findUnique({
        where: { id: parseInt(roomId) },
        include: {
          _count: { select: { tenants: true } }
        }
      });

      if (!newRoom) {
        return res.status(404).json({
          success: false,
          message: 'Selected room not found'
        });
      }

      if (newRoom._count.tenants >= newRoom.maxOccupancy) {
        return res.status(400).json({
          success: false,
          message: 'Selected room is already at full capacity'
        });
      }

      newRoomId = parseInt(roomId);

      const oldRoom = await prisma.room.findUnique({
        where: { id: existingTenant.roomId },
        include: {
          _count: { select: { tenants: true } }
        }
      });

      await prisma.room.update({
        where: { id: newRoomId },
        data: { status: newRoom._count.tenants + 1 >= newRoom.maxOccupancy ? 'occupied' : 'available' }
      });

      if (oldRoom && oldRoom._count.tenants - 1 < oldRoom.maxOccupancy) {
        await prisma.room.update({
          where: { id: oldRoom.id },
          data: { status: 'available' }
        });
      }
    }

    const tenant = await prisma.tenant.update({
      where: { id: parseInt(id) },
      data: {
        fullName,
        email: email || null,
        phone,
        gender,
        occupation: occupation || null,
        address: address || null,
        emergencyName: emergencyName || null,
        emergencyPhone: emergencyPhone || null,
        checkInDate: checkInDate ? new Date(checkInDate) : undefined,
        roomId: newRoomId,
        status: status || existingTenant.status
      },
      include: {
        room: {
          select: {
            id: true,
            roomNumber: true,
            type: true
          }
        }
      }
    });

    await prisma.activity.create({
      data: {
        action: 'UPDATE',
        details: `Tenant ${tenant.fullName} updated`,
        entity: 'tenant',
        entityId: tenant.id,
        adminName: req.admin.name
      }
    });

    res.json({
      success: true,
      message: 'Tenant updated successfully',
      data: tenant
    });
  } catch (error) {
    next(error);
  }
};

const deleteTenant = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tenant = await prisma.tenant.findUnique({
      where: { id: parseInt(id) },
      include: { room: true }
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found'
      });
    }

    await prisma.tenant.delete({
      where: { id: parseInt(id) }
    });

    const remainingTenants = await prisma.tenant.count({
      where: { roomId: tenant.roomId }
    });

    await prisma.room.update({
      where: { id: tenant.roomId },
      data: {
        status: remainingTenants >= tenant.room.maxOccupancy ? 'occupied' : 'available'
      }
    });

    await prisma.activity.create({
      data: {
        action: 'DELETE',
        details: `Tenant ${tenant.fullName} removed from room ${tenant.room.roomNumber}`,
        entity: 'tenant',
        entityId: tenant.id,
        adminName: req.admin.name
      }
    });

    res.json({
      success: true,
      message: 'Tenant deleted successfully. Room is now available.'
    });
  } catch (error) {
    next(error);
  }
};

const checkOutTenant = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tenant = await prisma.tenant.findUnique({
      where: { id: parseInt(id) },
      include: { room: true }
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found'
      });
    }

    const updatedTenant = await prisma.tenant.update({
      where: { id: parseInt(id) },
      data: {
        status: 'checked_out',
        checkOutDate: new Date()
      },
      include: { room: true }
    });

    const remainingTenants = await prisma.tenant.count({
      where: {
        roomId: tenant.roomId,
        status: 'active'
      }
    });

    await prisma.room.update({
      where: { id: tenant.roomId },
      data: {
        status: remainingTenants >= tenant.room.maxOccupancy ? 'occupied' : 'available'
      }
    });

    await prisma.activity.create({
      data: {
        action: 'CHECKOUT',
        details: `Tenant ${tenant.fullName} checked out from room ${tenant.room.roomNumber}`,
        entity: 'tenant',
        entityId: tenant.id,
        adminName: req.admin.name
      }
    });

    res.json({
      success: true,
      message: 'Tenant checked out successfully',
      data: updatedTenant
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTenants,
  getTenantById,
  createTenant,
  updateTenant,
  deleteTenant,
  checkOutTenant
};
