import { Router, Request, Response, NextFunction } from 'express';
import TrialGroup, { ITrialGroup } from '../models/TrialGroup';

const router = Router();

// GET /api/trial-groups - list all trial groups
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const groups = await TrialGroup.find().sort({ name: 1 });
        res.json(groups);
    } catch (err) {
        next(err);
    }
});

// GET /api/trial-groups/:id - get single trial group
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const group = await TrialGroup.findById(req.params.id);
        if (!group) {
            return res.status(404).json({ message: 'Trial group not found' });
        }
        res.json(group);
    } catch (err) {
        next(err);
    }
});

// GET /api/trial-groups/:id/trials - get trials for a group
router.get('/:id/trials', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const group = await TrialGroup.findById(req.params.id);
        if (!group) {
            return res.status(404).json({ message: 'Trial group not found' });
        }
        res.json(group.trials || []);
    } catch (err) {
        next(err);
    }
});

// POST /api/trial-groups - create trial group
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, objective, trials } = req.body;
        const group = new TrialGroup({
            name,
            objective,
            trials: trials || [],
            createdBy: req.body.createdBy || 'system',
        });
        await group.save();
        res.status(201).json(group);
    } catch (err) {
        next(err);
    }
});

// PUT /api/trial-groups/:id - update trial group
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const group = await TrialGroup.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!group) {
            return res.status(404).json({ message: 'Trial group not found' });
        }
        res.json(group);
    } catch (err) {
        next(err);
    }
});

// DELETE /api/trial-groups/:id - delete trial group
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const group = await TrialGroup.findByIdAndDelete(req.params.id);
        if (!group) {
            return res.status(404).json({ message: 'Trial group not found' });
        }
        res.json({ message: 'Trial group deleted' });
    } catch (err) {
        next(err);
    }
});

export default router;