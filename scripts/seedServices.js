require('./dnsSet');
require('../config/env');

const mongoose = require('mongoose');
const logger = require('../utils/logger');
const HdmService = require('../models/hdm/Service');

const services = [
  {
    title: 'Architectural Designs',
    description:
      'Thoughtful architectural concepts, plans, and design documentation tailored to your space and needs.',
    icon: '🏛️',
  },
  {
    title: 'Financial Accounting',
    description:
      'Bookkeeping, financial reporting, and accounting support to keep your records accurate and organized.',
    icon: '📊',
  },
];

const seedServices = async () => {
  const existing = await HdmService.find({
    title: { $in: services.map((service) => service.title) },
  }).select('title');
  const existingTitles = new Set(existing.map((service) => service.title));
  const missingServices = services.filter(
    (service) => !existingTitles.has(service.title)
  );

  if (!missingServices.length) {
    logger.info('Services already seeded');
    return;
  }

  const lastService = await HdmService.findOne().sort({ order: -1 }).select('order');
  let order = Number(lastService?.order) || 0;

  await HdmService.insertMany(
    missingServices.map((service) => ({
      ...service,
      order: ++order,
      isActive: true,
    }))
  );

  logger.info(`Seeded services: ${missingServices.map((service) => service.title).join(', ')}`);
};

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    logger.db(`Connected → ${mongoose.connection.name}`);
    await seedServices();
  } catch (error) {
    logger.error(`Service seed failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
