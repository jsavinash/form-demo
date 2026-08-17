const express = require('express');
const router = express.Router();
const Observation = require('../models/Observation');
const TrialGroup = require('../models/TrialGroup');
const upload = require('../middleware/upload');

// Helper to map uploaded files to file schema
const mapFiles = (files, fieldname) => {
    if (!files || !files[fieldname]) return [];
    return files[fieldname].map((f) => ({
        filename: f.filename,
        originalName: f.originalname,
        path: `/uploads/${fieldname === 'processFiles' ? 'process' : fieldname}/${f.filename}`,
        size: f.size,
        mimeType: f.mimetype,
    }));
};

// GET /api/observations - list with filters & pagination (infinite scroll)
router.get('/', async (req, res, next) => {
    try {
        const {
            days,
            user,
            trialGroup,
            location,
            objective,
            date,
            page = 1,
            limit = 20,
            sortBy = 'trialDate',
            sortOrder = 'desc',
        } = req.query;

        const filter = {};

        // Date range filter (+/- days)
        if (days) {
            const numDays = parseInt(days);
            const fromDate = new Date();
            fromDate.setDate(fromDate.getDate() - numDays);
            filter.trialDate = { $gte: fromDate };
        }

        if (user) {
            filter.user = { $regex: user, $options: 'i' };
        }

        if (trialGroup) {
            filter.trialGroupName = { $regex: trialGroup, $options: 'i' };
        }

        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }

        if (objective) {
            // Find trial groups matching the objective, then filter by their IDs
            const matchingGroups = await TrialGroup.find({
                objective: { $regex: objective, $options: 'i' },
            }).select('_id');
            const groupIds = matchingGroups.map((g) => g._id);
            filter.trialGroupId = { $in: groupIds };
        }

        if (date) {
            const searchDate = new Date(date);
            const nextDay = new Date(searchDate);
            nextDay.setDate(nextDay.getDate() + 1);
            filter.trialDate = { $gte: searchDate, $lt: nextDay };
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sort = {};
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

        const [observations, total] = await Promise.all([
            Observation.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(parseInt(limit))
                .populate('trialGroupId', 'name objective'),
            Observation.countDocuments(filter),
        ]);

        res.json({
            data: observations,
            total,
            page: parseInt(page),
            limit: parseInt(limit),
            hasMore: skip + observations.length < total,
        });
    } catch (err) {
        next(err);
    }
});

// GET /api/observations/:id - get single observation
router.get('/:id', async (req, res, next) => {
    try {
        const observation = await Observation.findById(req.params.id).populate(
            'trialGroupId',
            'name objective'
        );
        if (!observation) {
            return res.status(404).json({ message: 'Observation not found' });
        }
        res.json(observation);
    } catch (err) {
        next(err);
    }
});

// POST /api/observations - create observation (multipart/form-data)
router.post(
    '/',
    upload.fields([
        { name: 'images', maxCount: 10 },
        { name: 'videos', maxCount: 1 },
        { name: 'processFiles', maxCount: 5 },
    ]),
    async (req, res, next) => {
        try {
            const body = req.body;

            // Parse measurements if sent as JSON string
            let measurements = {};
            if (body.measurements) {
                try {
                    measurements =
                        typeof body.measurements === 'string'
                            ? JSON.parse(body.measurements)
                            : body.measurements;
                } catch (e) {
                    measurements = {};
                }
            }

            const observation = new Observation({
                user: body.user || 'Unknown User',
                trialGroupId: body.trialGroupId,
                trialGroupName: body.trialGroupName,
                threeDigitTrial: body.threeDigitTrial,
                location: body.location,
                observation: body.observation,
                images: mapFiles(req.files, 'images'),
                videos: mapFiles(req.files, 'videos'),
                processFiles: mapFiles(req.files, 'processFiles'),
                measurements,
                trialDate: body.trialDate || new Date(),
                status: body.status || 'submitted',
                clientId: body.clientId,
                createdBy: body.createdBy || 'system',
            });

            await observation.save();
            res.status(201).json(observation);
        } catch (err) {
            next(err);
        }
    }
);

// PUT /api/observations/:id - update observation
router.put(
    '/:id',
    upload.fields([
        { name: 'images', maxCount: 10 },
        { name: 'videos', maxCount: 1 },
        { name: 'processFiles', maxCount: 5 },
    ]),
    async (req, res, next) => {
        try {
            const body = req.body;

            let measurements = {};
            if (body.measurements) {
                try {
                    measurements =
                        typeof body.measurements === 'string'
                            ? JSON.parse(body.measurements)
                            : body.measurements;
                } catch (e) {
                    measurements = {};
                }
            }

            const updateData = {
                user: body.user,
                trialGroupId: body.trialGroupId,
                trialGroupName: body.trialGroupName,
                threeDigitTrial: body.threeDigitTrial,
                location: body.location,
                observation: body.observation,
                measurements,
                trialDate: body.trialDate,
                status: body.status,
            };

            // Only update files if new ones were uploaded
            const newImages = mapFiles(req.files, 'images');
            const newVideos = mapFiles(req.files, 'videos');
            const newProcessFiles = mapFiles(req.files, 'processFiles');

            if (newImages.length > 0) updateData.images = newImages;
            if (newVideos.length > 0) updateData.videos = newVideos;
            if (newProcessFiles.length > 0) updateData.processFiles = newProcessFiles;

            const observation = await Observation.findByIdAndUpdate(
                req.params.id,
                updateData,
                { new: true, runValidators: true }
            );

            if (!observation) {
                return res.status(404).json({ message: 'Observation not found' });
            }
            res.json(observation);
        } catch (err) {
            next(err);
        }
    }
);

// DELETE /api/observations/:id - delete observation
router.delete('/:id', async (req, res, next) => {
    try {
        const observation = await Observation.findByIdAndDelete(req.params.id);
        if (!observation) {
            return res.status(404).json({ message: 'Observation not found' });
        }
        res.json({ message: 'Observation deleted' });
    } catch (err) {
        next(err);
    }
});

// POST /api/observations/sync - bulk sync offline observations
router.post(
    '/sync',
    upload.fields([
        { name: 'images', maxCount: 10 },
        { name: 'videos', maxCount: 1 },
        { name: 'processFiles', maxCount: 5 },
    ]),
    async (req, res, next) => {
        try {
            const body = req.body;
            const results = [];

            // Handle single or array of observations
            const items = Array.isArray(body) ? body : [body];

            for (const item of items) {
                try {
                    let measurements = {};
                    if (item.measurements) {
                        try {
                            measurements =
                                typeof item.measurements === 'string'
                                    ? JSON.parse(item.measurements)
                                    : item.measurements;
                        } catch (e) {
                            measurements = {};
                        }
                    }

                    // Check if already synced by clientId
                    let observation = null;
                    if (item.clientId) {
                        observation = await Observation.findOne({
                            clientId: item.clientId,
                        });
                    }

                    if (observation) {
                        // Update existing
                        Object.assign(observation, {
                            user: item.user,
                            trialGroupId: item.trialGroupId,
                            trialGroupName: item.trialGroupName,
                            threeDigitTrial: item.threeDigitTrial,
                            location: item.location,
                            observation: item.observation,
                            measurements,
                            trialDate: item.trialDate,
                            status: item.status || 'submitted',
                        });
                        await observation.save();
                        results.push({ clientId: item.clientId, status: 'updated', data: observation });
                    } else {
                        // Create new
                        const newObs = new Observation({
                            user: item.user || 'Unknown User',
                            trialGroupId: item.trialGroupId,
                            trialGroupName: item.trialGroupName,
                            threeDigitTrial: item.threeDigitTrial,
                            location: item.location,
                            observation: item.observation,
                            measurements,
                            trialDate: item.trialDate || new Date(),
                            status: item.status || 'submitted',
                            clientId: item.clientId,
                            createdBy: item.createdBy || 'system',
                        });
                        await newObs.save();
                        results.push({ clientId: item.clientId, status: 'created', data: newObs });
                    }
                } catch (itemErr) {
                    results.push({
                        clientId: item.clientId,
                        status: 'error',
                        error: itemErr.message,
                    });
                }
            }

            res.json({ results });
        } catch (err) {
            next(err);
        }
    }
);

module.exports = router;