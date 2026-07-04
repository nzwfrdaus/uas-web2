const { z } = require('zod');

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  remember: z.boolean().optional()
});

const roomSchema = z.object({
  roomNumber: z.string().min(1, 'Room number is required'),
  type: z.string().min(1, 'Room type is required'),
  description: z.string().optional(),
  price: z.string().min(1, 'Price is required'),
  status: z.enum(['available', 'occupied', 'maintenance']).default('available'),
  floor: z.string().optional(),
  size: z.string().optional(),
  maxOccupancy: z.string().optional(),
  facilities: z.string().optional()
});

const tenantSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  gender: z.enum(['male', 'female', 'other']),
  occupation: z.string().optional(),
  address: z.string().optional(),
  emergencyName: z.string().optional(),
  emergencyPhone: z.string().optional(),
  checkInDate: z.string().min(1, 'Check-in date is required'),
  roomId: z.string().min(1, 'Room is required')
});

const facilitySchema = z.object({
  name: z.string().min(1, 'Facility name is required'),
  description: z.string().optional(),
  icon: z.string().optional()
});

const paymentSchema = z.object({
  tenantId: z.string().min(1, 'Tenant is required'),
  month: z.string().min(1, 'Month is required'),
  year: z.string().min(1, 'Year is required'),
  amount: z.string().min(1, 'Amount is required'),
  paymentMethod: z.string().min(1, 'Payment method is required'),
  status: z.enum(['paid', 'pending', 'overdue', 'partial']).default('paid'),
  notes: z.string().optional()
});

const validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    if (error.errors) {
      const errors = error.errors.map(e => ({
        field: e.path.join('.'),
        message: e.message
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }
    next(error);
  }
};

module.exports = {
  loginSchema,
  roomSchema,
  tenantSchema,
  facilitySchema,
  paymentSchema,
  validate
};
