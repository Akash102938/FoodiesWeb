import itemModel from '../modals/itemModel.js'

// CREATE ITEM
export const createItem = async (req, res, next) => {
  try {
    const { name, description, category, price, rating, hearts } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

    const newItem = new itemModel({
      name,
      description,
      category,
      price,
      rating,
      hearts,
      imageUrl,
    });

    const saved = await newItem.save();
    res.status(201).json(saved);
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ message: 'Item name already exists' });
    } else {
      next(error);
    }
  }
};

// GET ALL ITEMS
export const getItems = async (req, res, next) => {
  try {
    const items = await itemModel.find().sort({ createdAt: -1 });
    const forwardedProto = req.get('x-forwarded-proto');
    const protocol = (forwardedProto || req.protocol).split(',')[0].trim();
    const host = `${protocol}://${req.get('host')}`;

    const withFullUrl = items.map(i => {
      const item = i.toObject();
      if (!item.imageUrl) return item;

      if (/^https?:\/\//i.test(item.imageUrl)) {
        try {
          const image = new URL(item.imageUrl);
          if (image.hostname === 'localhost' || image.hostname === '127.0.0.1') {
            item.imageUrl = `${host}${image.pathname}`;
          }
        } catch {
          // Keep malformed/external values from becoming fabricated URLs.
        }
      } else {
        const path = item.imageUrl.startsWith('/') ? item.imageUrl : `/${item.imageUrl}`;
        item.imageUrl = `${host}${path}`;
      }

      return item;
    });

    res.json(withFullUrl);
  } catch (error) {
    next(error);
  }
};

// DELETE ITEM
export const deleteItem = async (req, res, next) => {
  try {
    const removed = await itemModel.findByIdAndDelete(req.params.id);
    if (!removed) {
      return res.status(404).json({ message: 'Item not found' });
    }
    res.status(200).json({ message: 'Item deleted successfully' });
  } catch (error) {
    next(error);
  }
};
