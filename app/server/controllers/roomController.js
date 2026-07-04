const { prisma } = require('../config/database');
const path = require('path');
const fs = require('fs');

const getAllRooms = async (req, res, next) => {
  try {
    const { search, type, status, sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 10 } = req.query;

    const where = {};
    if (search) {
      where.OR = [
        { roomNumber: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (type) where.type = type;
    if (status) where.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [rooms, total] = await Promise.all([
      prisma.room.findMany({
        where,
        include: {
          tenants: {
            where: { status: 'active' },
            select: {
              id: true,
              fullName: true,
              checkInDate: true
            }
          },
          facilities: {
            include: {
              facility: true
            }
          },
          _count: {
            select: { tenants: true }
          }
        },
        skip,
        take,
        orderBy: { [sortBy]: sortOrder }
      }),
      prisma.room.count({ where })
    ]);

    const formattedRooms = rooms.map(room => ({
      ...room,
      currentOccupancy: room._count.tenants,
      facilities: room.facilities.map(rf => rf.facility)
    }));

    res.json({
      success: true,
      data: formattedRooms,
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

const getRoomById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const room = await prisma.room.findUnique({
      where: { id: parseInt(id) },
      include: {
        tenants: {
          where: { status: 'active' },
          include: {
            payments: {
              orderBy: { createdAt: 'desc' },
              take: 6
            }
          }
        },
        facilities: {
          include: {
            facility: true
          }
        },
        _count: {
          select: { tenants: true }
        }
      }
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.json({
      success: true,
      data: {
        ...room,
        currentOccupancy: room._count.tenants,
        facilities: room.facilities.map(rf => rf.facility)
      }
    });
  } catch (error) {
    next(error);
  }
};

const createRoom = async (req, res, next) => {
  try {
    const { roomNumber, type, description, price, status, floor, size, maxOccupancy, facilities } = req.body;
    const image = req.file ? `/uploads/rooms/${req.file.filename}` : null;

    const facilityIds = facilities ? JSON.parse(facilities) : [];

    const room = await prisma.room.create({
      data: {
        roomNumber,
        type,
        description,
        price: parseFloat(price),
        status,
        image,
        floor: floor ? parseInt(floor) : 1,
        size,
        maxOccupancy: maxOccupancy ? parseInt(maxOccupancy) : 1,
        facilities: {
          create: facilityIds.map(fid => ({
            facility: { connect: { id: parseInt(fid) } }
          }))
        }
      },
      include: {
        facilities: {
          include: { facility: true }
        }
      }
    });

    await prisma.activity.create({
      data: {
        action: 'CREATE',
        details: `Room ${room.roomNumber} created`,
        entity: 'room',
        entityId: room.id,
        adminName: req.admin.name
      }
    });

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: room
    });
  } catch (error) {
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

const updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { roomNumber, type, description, price, status, floor, size, maxOccupancy, facilities } = req.body;

    const existingRoom = await prisma.room.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingRoom) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    let image = existingRoom.image;
    if (req.file) {
      if (existingRoom.image) {
        const oldPath = path.join(__dirname, '../..', existingRoom.image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      image = `/uploads/rooms/${req.file.filename}`;
    }

    const facilityIds = facilities ? JSON.parse(facilities) : [];

    const room = await prisma.room.update({
      where: { id: parseInt(id) },
      data: {
        roomNumber,
        type,
        description,
        price: parseFloat(price),
        status,
        image,
        floor: floor ? parseInt(floor) : 1,
        size,
        maxOccupancy: maxOccupancy ? parseInt(maxOccupancy) : 1,
        facilities: {
          deleteMany: {},
          create: facilityIds.map(fid => ({
            facility: { connect: { id: parseInt(fid) } }
          }))
        }
      },
      include: {
        facilities: {
          include: { facility: true }
        }
      }
    });

    await prisma.activity.create({
      data: {
        action: 'UPDATE',
        details: `Room ${room.roomNumber} updated`,
        entity: 'room',
        entityId: room.id,
        adminName: req.admin.name
      }
    });

    res.json({
      success: true,
      message: 'Room updated successfully',
      data: room
    });
  } catch (error) {
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

const deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;

    const room = await prisma.room.findUnique({
      where: { id: parseInt(id) },
      include: { tenants: true }
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    if (room.tenants.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete room with active tenants. Please move tenants first.'
      });
    }

    if (room.image) {
      const imagePath = path.join(__dirname, '../..', room.image);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }

    await prisma.room.delete({
      where: { id: parseInt(id) }
    });

    await prisma.activity.create({
      data: {
        action: 'DELETE',
        details: `Room ${room.roomNumber} deleted`,
        entity: 'room',
        entityId: room.id,
        adminName: req.admin.name
      }
    });

    res.json({
      success: true,
      message: 'Room deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

const getAvailableRooms = async (req, res, next) => {
  try {
    const rooms = await prisma.room.findMany({
      where: {
        status: 'available'
      },
      include: {
        tenants: {
          where: { status: 'active' },
          select: { id: true }
        }
      }
    });

    const availableRooms = rooms.filter(room => {
      return room.tenants.length < room.maxOccupancy;
    });

    res.json({
      success: true,
      data: availableRooms
    });
  } catch (error) {
    next(error);
  }
};

const getRoomTypes = async (req, res, next) => {
  try {
    const types = await prisma.room.findMany({
      select: { type: true },
      distinct: ['type']
    });

    res.json({
      success: true,
      data: types.map(t => t.type)
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  getAvailableRooms,
  getRoomTypes
};
