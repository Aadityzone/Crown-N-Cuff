const express = require('express');
const { Readable } = require('stream');

const router = express.Router();

const cloudinary = require('../config/cloudinary');
const upload = require('../middleware/uploadMiddleware');

const { protect, admin } = require('../middleware/authMiddleware');

router.post(
    '/',
    protect,
    admin,
    upload.array('images', 10),
    async (req, res) => {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({
                    message: 'No images uploaded'
                });
            }

            for (const file of req.files) {
                if (!upload.isValidImageMagicBytes(file.buffer, file.mimetype)) {
                    return res.status(400).json({
                        message: 'Invalid image file signature. Only genuine JPEG, PNG, or WebP files are accepted.'
                    });
                }
            }

            const uploadPromises = req.files.map((file) => {
                return new Promise((resolve, reject) => {
                    const uploadStream = cloudinary.uploader.upload_stream(
                        {
                            folder: 'crown-cuff/products',
                            resource_type: 'image'
                        },
                        (error, result) => {
                            if (error) {
                                reject(error);
                            } else {
                                resolve({
                                    url: result.secure_url,
                                    publicId: result.public_id
                                });
                            }
                        }
                    );

                    Readable.from(file.buffer).pipe(uploadStream);
                });
            });

            const uploadedImages = await Promise.all(uploadPromises);

            res.status(201).json({
                message: 'Images uploaded successfully',
                images: uploadedImages
            });

        } catch (error) {
            console.error('Cloudinary upload error:', error);

            res.status(500).json({
                message: error.message || 'Image upload failed'
            });
        }
    }
);

module.exports = router;