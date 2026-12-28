const Airdrop = require('../models/airdropModel');
const mongoose = require('mongoose');

/**
 * Service for handling airdrop-related operations
 */
class AirdropService {
  /**
   * Get all airdrops with optional filtering
   * @param {Object} filters - Query filters
   * @param {Object} options - Query options (pagination, sorting)
   * @returns {Promise<Array>} - Array of airdrops
   */
  async getAllAirdrops(filters = {}, options = {}) {
    const { page = 1, limit = 50, sortBy = 'createdAt', sortOrder = -1 } = options;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder };

    return await Airdrop.find(filters)
      .sort(sort)
      .skip(skip)
      .limit(limit);
  }

  /**
   * Get airdrop by ID
   * @param {string} id - Airdrop ID
   * @returns {Promise<Object>} - Airdrop object
   */
  async getAirdropById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error('Invalid airdrop ID');
    }

    const airdrop = await Airdrop.findById(id);
    if (!airdrop) {
      throw new Error('Airdrop not found');
    }

    return airdrop;
  }

  /**
   * Create a new airdrop
   * @param {Object} airdropData - Airdrop data
   * @returns {Promise<Object>} - Created airdrop
   */
  async createAirdrop(airdropData) {
    try {
      // Generate a unique airdropId
      const latestAirdrop = await Airdrop.findOne().sort({ airdropId: -1 });
      airdropData.airdropId = latestAirdrop ? latestAirdrop.airdropId + 1 : 1;

      // Create the airdrop
      const airdrop = await Airdrop.create(airdropData);
      return airdrop;
    } catch (error) {
      throw new Error(`Error creating airdrop: ${error.message}`);
    }
  }

  /**
   * Add many airdrops. The whole list is validated before anything is saved,
   * and titles that already exist are skipped.
   * @param {Array<Object>} list - Airdrops, in the order they should be shown
   * @returns {Promise<{created: number, skipped: number}>}
   */
  async importAirdrops(list) {
    const existing = new Set((await Airdrop.find({}, 'title')).map((a) => a.title));
    const latest = await Airdrop.findOne().sort({ airdropId: -1 });
    let nextId = latest ? latest.airdropId + 1 : 1;
    const now = Date.now();

    const docs = [];
    for (const [index, item] of list.entries()) {
      const { _id, airdropId, telegram, views, updates, createdAt, updatedAt, ...fields } = item || {};
      if (existing.has(fields.title)) continue;
      existing.add(fields.title);

      const doc = new Airdrop({
        ...fields,
        airdropId: nextId++,
        skipTelegramNotification: true,
        // Lists are sorted newest first, so earlier items get later times
        createdAt: new Date(now - index * 1000),
      });
      try {
        await doc.validate();
      } catch (error) {
        throw new Error(`Airdrop ${index + 1} (${fields.title || 'no title'}): ${error.message}`);
      }
      docs.push(doc);
    }

    await Airdrop.insertMany(docs);
    return { created: docs.length, skipped: list.length - docs.length };
  }

  /**
   * Update an existing airdrop
   * @param {string} id - Airdrop ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} - Updated airdrop
   */
  async updateAirdrop(id, updateData) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error('Invalid airdrop ID');
    }

    const airdrop = await Airdrop.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!airdrop) {
      throw new Error('Airdrop not found');
    }

    return airdrop;
  }

  /**
   * Delete an airdrop
   * @param {string} id - Airdrop ID
   * @returns {Promise<Object>} - Deleted airdrop
   */
  async deleteAirdrop(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error('Invalid airdrop ID');
    }

    const airdrop = await Airdrop.findByIdAndDelete(id);

    if (!airdrop) {
      throw new Error('Airdrop not found');
    }

    return airdrop;
  }

  /**
   * Update airdrop status
   * @param {string} id - Airdrop ID
   * @param {string} status - New status
   * @returns {Promise<Object>} - Updated airdrop
   */
  async updateAirdropStatus(id, status) {
    return this.updateAirdrop(id, { status });
  }

  /**
   * Add an update to an airdrop
   * @param {string} id - Airdrop ID
   * @param {string} content - Update content
   * @param {Object} options - Additional options
   * @param {boolean} options.skipTelegramNotification - Whether to skip Telegram notification
   * @param {boolean} options.sendTelegramNotification - Whether to send Telegram notification
   * @returns {Promise<Object>} - Updated airdrop
   */
  async addAirdropUpdate(id, content, options = {}) {
    try {
      // Validate ID
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error('Invalid airdrop ID');
      }

      // Find the airdrop
      const airdrop = await Airdrop.findById(id);

      if (!airdrop) {
        throw new Error('Airdrop not found');
      }

      // Create a new update
      const update = {
        content,
        date: new Date()
      };

      // Set the telegram data
      airdrop.telegram = airdrop.telegram || {};
      airdrop.telegram.explicitlySent = true;

      // Add the update to the airdrop
      airdrop.updates = airdrop.updates || [];
      airdrop.updates.push(update);

      // Save the airdrop
      await airdrop.save();

      // CRITICAL FIX: Check if we should skip Telegram notification
      // Handle all possible truthy values for skipTelegramNotification
      console.log('AIRDROP SERVICE - Raw options received:', options);
      console.log('AIRDROP SERVICE - skipTelegramNotification raw value:', options.skipTelegramNotification);
      console.log('AIRDROP SERVICE - skipTelegramNotification type:', typeof options.skipTelegramNotification);

      // Check for all possible truthy values
      const skipTelegramNotification = (
        options.skipTelegramNotification === true ||
        options.skipTelegramNotification === 'true' ||
        options.skipTelegramNotification === 1 ||
        options.skipTelegramNotification === '1' ||
        options.skipTelegramNotification === 'on' || // HTML checkbox can send 'on'
        options.skipTelegramNotification === 'yes' ||
        String(options.skipTelegramNotification).toLowerCase() === 'true'
      );

      // Force sendTelegramNotification to be the opposite of skipTelegramNotification
      // This ensures that if skipTelegramNotification is true, we never send a notification
      const sendTelegramNotification = !skipTelegramNotification;

      console.log('AIRDROP SERVICE - FINAL DECISION:');
      console.log('AIRDROP SERVICE - skipTelegramNotification:', skipTelegramNotification);
      console.log('AIRDROP SERVICE - sendTelegramNotification:', sendTelegramNotification);

      // Always call the telegramService, but pass the skipTelegramNotification flag
      // This way, the telegramService can decide whether to send the notification
      try {
        const telegramService = require('./telegramService');
        const telegramResult = await telegramService.sendAirdropUpdateToTelegram(
          airdrop,
          {
            updateContent: content,
            isExplicitUpdate: true,
            skipTelegramNotification: skipTelegramNotification
          }
        );

        // If successful and a message was sent (not skipped), update the airdrop with the message ID
        if (telegramResult.success && telegramResult.messageId) {
          // Get the index of the last update
          const updateIndex = airdrop.updates.length - 1;

          // Add the Telegram message ID to the update
          airdrop.updates[updateIndex].telegramMessageId = telegramResult.messageId;

          // Save the airdrop again with the updated Telegram info
          await airdrop.save();
        } else if (telegramResult.skipped) {
          console.log('Telegram notification was skipped as requested');
          // Get the index of the last update
          const updateIndex = airdrop.updates.length - 1;

          // Mark the update as skipped
          airdrop.updates[updateIndex].telegramSkipped = true;

          // Save the airdrop again with the updated info
          await airdrop.save();
        }
      } catch (telegramError) {
        // Don't fail if Telegram notification fails
        console.error(`Error sending Telegram update notification: ${telegramError.message}`);
      }

      return airdrop;
    } catch (error) {
      throw new Error(`Error adding update to airdrop: ${error.message}`);
    }
  }

  /**
   * Get airdrops by status
   * @param {string} status - Status to filter by
   * @param {Object} options - Query options
   * @returns {Promise<Array>} - Array of airdrops
   */
  async getAirdropsByStatus(status, options = {}) {
    return this.getAllAirdrops({ status }, options);
  }
}

module.exports = new AirdropService();
