import express from 'express';
import cors from 'cors';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 5000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

// Ensure data file exists
const ensureDataFile = async () => {
    if (!(await fs.pathExists(DATA_FILE))) {
        const initialData = {
            logs: [],
            settings: {
                exams: [], // Multiple exams
                dailyGoal: 0,
            },
            chapters: []
        };
        await fs.writeJson(DATA_FILE, initialData, { spaces: 2 });
    }
};

app.get('/api/data', async (req, res) => {
    try {
        await ensureDataFile();
        const data = await fs.readJson(DATA_FILE);
        // Migration for old settings
        if (data.settings && !data.settings.exams) {
            data.settings.exams = data.settings.examDate ? [{ id: Date.now().toString(), name: 'สอบทั่วไป', date: data.settings.examDate }] : [];
        }
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to read data' });
    }
});

app.post('/api/log', async (req, res) => {
    try {
        await ensureDataFile();
        const data = await fs.readJson(DATA_FILE);
        const newLog = { ...req.body, id: Date.now(), timestamp: new Date().toISOString() };
        data.logs.push(newLog);
        await fs.writeJson(DATA_FILE, data, { spaces: 2 });
        res.status(201).json(newLog);
    } catch (error) {
        res.status(500).json({ error: 'Failed to save log' });
    }
});

app.post('/api/settings', async (req, res) => {
    try {
        await ensureDataFile();
        const data = await fs.readJson(DATA_FILE);
        data.settings = { ...data.settings, ...req.body };
        await fs.writeJson(DATA_FILE, data, { spaces: 2 });
        res.json(data.settings);
    } catch (error) {
        res.status(500).json({ error: 'Failed to save settings' });
    }
});

app.post('/api/chapters', async (req, res) => {
    try {
        await ensureDataFile();
        const data = await fs.readJson(DATA_FILE);
        data.chapters = req.body;
        await fs.writeJson(DATA_FILE, data, { spaces: 2 });
        res.json(data.chapters);
    } catch (error) {
        res.status(500).json({ error: 'Failed to save chapters' });
    }
});

app.listen(PORT, async () => {
    await ensureDataFile();
    console.log(`Server running on http://localhost:${PORT}`);
});
