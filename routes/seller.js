const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Product = require('../models/Product');

/**
 * @route   POST /api/seller/product
 * @desc    Add a new product
 * @access  Private (Seller only)
 */
router.post('/product', auth, async (req, res) => {
    if (req.user.role !== 'seller' && req.user.role !== 'admin') {
        return res.status(403).json({ msg: 'Access denied.' });
    }

    const { title, description, price, stock, category, images } = req.body;

    try {
        const newProduct = new Product({
            sellerId: req.user.id,
            title,
            description,
            price,
            stock,
            category,
            images,
            marketingLink: `https://novelleyx.com/pin/${Math.random().toString(36).substr(2, 9)}` // Mock Pinterest-style pin link
        });

        const product = await newProduct.save();
        res.json(product);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

/**
 * @route   PUT /api/seller/product/:id
 * @desc    Edit a product
 * @access  Private (Seller only)
 */
router.put('/product/:id', auth, async (req, res) => {
    try {
        let product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: 'Product not found' });

        // Ensure user owns product
        if (product.sellerId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        product = await Product.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
        res.json(product);
    } catch (err) {
        res.status(500).send('Server error');
    }
});

/**
 * @route   DELETE /api/seller/product/:id
 * @desc    Delete a product
 * @access  Private
 */
router.delete('/product/:id', auth, async (req, res) => {
    try {
        let product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: 'Product not found' });

        if (product.sellerId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await product.remove();
        res.json({ msg: 'Product removed' });
    } catch (err) {
        res.status(500).send('Server error');
    }
});

/**
 * @route   GET /api/seller/inventory
 * @desc    Get all products for a seller
 * @access  Private
 */
router.get('/inventory', auth, async (req, res) => {
    try {
        const products = await Product.find({ sellerId: req.user.id });
        res.json(products);
    } catch (err) {
        res.status(500).send('Server error');
    }
});

module.exports = router;
