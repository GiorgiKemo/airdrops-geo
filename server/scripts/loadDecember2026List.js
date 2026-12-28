const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const { Airdrop } = require('../models');
const airdropService = require('../services/airdropService');
const cacheService = require('../services/cacheService');
const logger = require('../utils/logger');

const CHANGE_ID = 'december-2026-list';
const LIST_FILE = path.join(__dirname, '../../client/public/data/airdrops-2026-12.json');

/**
 * Add the December 2026 airdrops and remove the placeholder "TEST" listing.
 * A record in the `datachanges` collection makes this run only once, so
 * listings that an admin edits or deletes later are not brought back.
 * A failure is logged and tried again on the next start.
 */
const loadDecember2026List = async () => {
  try {
    const changes = mongoose.connection.db.collection('datachanges');
    if (await changes.findOne({ _id: CHANGE_ID })) return;

    const list = JSON.parse(fs.readFileSync(LIST_FILE, 'utf8'));
    const { created, skipped } = await airdropService.importAirdrops(list);
    logger.info(`December 2026 list: added ${created} airdrops, skipped ${skipped}`);

    const placeholders = await Airdrop.find({ title: 'TEST', token: 'TEST', description: 'TEST' });
    if (placeholders.length === 1) {
      await Airdrop.deleteOne({ _id: placeholders[0]._id });
      logger.info(`Removed the placeholder listing: ${JSON.stringify(placeholders[0])}`);
    } else {
      logger.warn(`Expected one placeholder listing, found ${placeholders.length}. None removed.`);
    }

    await changes.insertOne({ _id: CHANGE_ID, appliedAt: new Date() });
    await cacheService.invalidate('airdrops:*');
  } catch (error) {
    logger.error(`Error loading the December 2026 list: ${error.message}`);
  }
};

module.exports = loadDecember2026List;
