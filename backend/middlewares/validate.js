const Joi = require('joi');

const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], { abortEarly: false, stripUnknown: true });

    if (error) {
      const details = error.details.map((d) => d.message);
      return res.status(422).json({ success: false, message: 'Validation failed', errors: details });
    }

    req[source] = value;
    next();
  };
};

// Schemas
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  role: Joi.string().valid('user', 'admin').default('user'),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid('approved', 'rejected').required(),
});

const verifyCertIdSchema = Joi.object({
  certificate_id: Joi.string().required(),
});

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  updateStatusSchema,
  verifyCertIdSchema,
};
