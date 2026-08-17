import mongoose from 'mongoose';
import TrialGroup, { ITrialGroup } from './models/TrialGroup';
import Observation, { IObservation } from './models/Observation';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI: string =
    process.env.MONGO_URI || 'mongodb://localhost:27017/trial_observation';

const seedData = async (): Promise<void> => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        await TrialGroup.deleteMany({});
        await Observation.deleteMany({});
        console.log('Cleared existing data');

        // Create trial groups
        const groups: Partial<ITrialGroup>[] = [
            {
                name: 'Group A - Extrusion Trials',
                objective: 'Evaluate extrusion parameters',
                trials: [
                    { threeDigitTrial: '101' },
                    { threeDigitTrial: '102' },
                    { threeDigitTrial: '103' },
                ],
            },
            {
                name: 'Group B - Drying Trials',
                objective: 'Optimize drying conditions',
                trials: [
                    { threeDigitTrial: '201' },
                    { threeDigitTrial: '202' },
                    { threeDigitTrial: '203' },
                ],
            },
            {
                name: 'Group C - Batching Trials',
                objective: 'Test batch formulations',
                trials: [
                    { threeDigitTrial: '301' },
                    { threeDigitTrial: '302' },
                    { threeDigitTrial: '303' },
                ],
            },
        ];

        const savedGroups = (await TrialGroup.insertMany(groups)) as ITrialGroup[];
        console.log(`Created ${savedGroups.length} trial groups`);

        // Create sample observations
        const observations: Partial<IObservation>[] = [
            {
                user: 'Nishad',
                trialGroupId: savedGroups[0]._id,
                trialGroupName: savedGroups[0].name,
                threeDigitTrial: '101',
                location: 'Extrusion',
                observation: 'Extrusion ran smoothly at 300 RPM. Product looked consistent.',
                measurements: {
                    waterActivity: 0.45,
                    uncoatedBushelWt: 42.5,
                    coatedBushelWt: 44.1,
                    protein: 12.3,
                    moisture: 8.2,
                    fat: 3.1,
                    pfg: '2.5',
                    hammermillScreen: '1.5mm',
                    d10: 120,
                    d50: 350,
                    d90: 780,
                    mofCalc: 0.85,
                    mofRotap: 0.82,
                },
                trialDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
                status: 'submitted',
            },
            {
                user: 'Avinash',
                trialGroupId: savedGroups[1]._id,
                trialGroupName: savedGroups[1].name,
                threeDigitTrial: '202',
                location: 'Dryer',
                observation: 'Drying completed. Moisture content within target range.',
                measurements: {
                    waterActivity: 0.38,
                    uncoatedBushelWt: 40.2,
                    coatedBushelWt: 41.8,
                    protein: 11.8,
                    moisture: 7.5,
                    fat: 2.9,
                    pfg: '2.2',
                    hammermillScreen: '2.0mm',
                    d10: 110,
                    d50: 320,
                    d90: 720,
                    mofCalc: 0.78,
                    mofRotap: 0.75,
                },
                trialDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
                status: 'submitted',
            },
            {
                user: 'Nishad',
                trialGroupId: savedGroups[2]._id,
                trialGroupName: savedGroups[2].name,
                threeDigitTrial: '303',
                location: 'Batching',
                observation: 'Batch mixed successfully. Viscosity within spec.',
                measurements: {
                    waterActivity: 0.52,
                    uncoatedBushelWt: 43.0,
                    coatedBushelWt: 45.2,
                    protein: 13.1,
                    moisture: 9.0,
                    fat: 3.4,
                    pfg: '2.8',
                    hammermillScreen: '1.0mm',
                    d10: 95,
                    d50: 280,
                    d90: 650,
                    mofCalc: 0.72,
                    mofRotap: 0.70,
                },
                trialDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                status: 'submitted',
            },
        ];

        const savedObs = await Observation.insertMany(observations);
        console.log(`Created ${savedObs.length} sample observations`);

        console.log('Seed completed successfully');
        process.exit(0);
    } catch (err) {
        console.error('Seed failed:', err);
        process.exit(1);
    }
};

seedData();