const slugify = require('slugify');

/**
 * Generate a unique slug from a title
 * @param {string} title - The title to slugify
 * @param {Model} Model - Mongoose model to check for uniqueness
 * @param {string} existingId - Optional ID to exclude from uniqueness check (for updates)
 * @returns {Promise<string>} - Unique slug
 */
const generateUniqueSlug = async (title, Model, existingId = null) => {
  const baseSlug = slugify(title, {
    lower: true,
    strict: true,
    trim: true
  });

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const query = { slug };
    if (existingId) {
      query._id = { $ne: existingId };
    }
    
    const existing = await Model.findOne(query);
    
    if (!existing) {
      return slug;
    }
    
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
};

module.exports = { generateUniqueSlug };
