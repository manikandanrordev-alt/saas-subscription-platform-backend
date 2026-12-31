const AppError = require('../utils/AppError');

function validate(schema, target = 'body') {
  return (req, _res, next) => {
    const { error, value } = schema.validate(req[target], {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      const errors = error.details.map((d) => ({ field: d.path.join('.'), message: d.message }));
      return next(new AppError('Validation failed', 400, 'VALIDATION_ERROR', errors));
    }
    req[target] = value;
    next();
  };
}

module.exports = { validate };
