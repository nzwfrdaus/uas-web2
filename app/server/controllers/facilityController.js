const { prisma } = require('../config/database');

const getAllFacilities = async (req, res, next) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'asc', page = 1, limit = 10 } = req.query;

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [facilities, total] = await Promise.all([
      prisma.facility.findMany({
        where,
        include: {
          _count: {
            select: { rooms: true }
          }
        },
        skip,
        take,
        orderBy: { [sortBy]: sortOrder }
      }),
      prisma.facility.count({ where })
    ]);

    res.json({
      success: true,
      data: facilities,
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

const getFacilityById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const facility = await prisma.facility.findUnique({
      where: { id: parseInt(id) },
      include: {
        rooms: {
          include: {
            room: {
              select: {
                id: true,
                roomNumber: true,
                type: true,
                status: true
              }
            }
          }
        }
      }
    });

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: 'Facility not found'
      });
    }

    res.json({
      success: true,
      data: facility
    });
  } catch (error) {
    next(error);
  }
};

const createFacility = async (req, res, next) => {
  try {
    const { name, description, icon } = req.body;

    const facility = await prisma.facility.create({
      data: {
        name,
        description: description || null,
        icon: icon || null
      }
    });

    await prisma.activity.create({
      data: {
        action: 'CREATE',
        details: `Facility ${facility.name} created`,
        entity: 'facility',
        entityId: facility.id,
        adminName: req.admin.name
      }
    });

    res.status(201).json({
      success: true,
      message: 'Facility created successfully',
      data: facility
    });
  } catch (error) {
    next(error);
  }
};

const updateFacility = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, icon } = req.body;

    const facility = await prisma.facility.update({
      where: { id: parseInt(id) },
      data: {
        name,
        description: description || null,
        icon: icon || null
      }
    });

    await prisma.activity.create({
      data: {
        action: 'UPDATE',
        details: `Facility ${facility.name} updated`,
        entity: 'facility',
        entityId: facility.id,
        adminName: req.admin.name
      }
    });

    res.json({
      success: true,
      message: 'Facility updated successfully',
      data: facility
    });
  } catch (error) {
    next(error);
  }
};

const deleteFacility = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.facility.delete({
      where: { id: parseInt(id) }
    });

    await prisma.activity.create({
      data: {
        action: 'DELETE',
        details: `Facility deleted`,
        entity: 'facility',
        entityId: parseInt(id),
        adminName: req.admin.name
      }
    });

    res.json({
      success: true,
      message: 'Facility deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

const getAllFacilitiesList = async (req, res, next) => {
  try {
    const facilities = await prisma.facility.findMany({
      orderBy: { name: 'asc' }
    });

    res.json({
      success: true,
      data: facilities
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllFacilities,
  getFacilityById,
  createFacility,
  updateFacility,
  deleteFacility,
  getAllFacilitiesList
};
