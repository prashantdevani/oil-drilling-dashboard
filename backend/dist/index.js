"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const xlsx_1 = __importDefault(require("xlsx"));
const openai_1 = __importDefault(require("openai"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5001;
// OpenAI configuration
const openai = new openai_1.default({
    apiKey: process.env.OPENAI_API_KEY,
});
// Middleware
app.use((0, cors_1.default)({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express_1.default.json());
app.use('/uploads', express_1.default.static('uploads'));
// Configure multer for file uploads
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path_1.default.extname(file.originalname));
    }
});
const upload = (0, multer_1.default)({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowedExtensions = ['.xlsx', '.xls'];
        const fileExtension = path_1.default.extname(file.originalname).toLowerCase();
        if (allowedExtensions.includes(fileExtension)) {
            cb(null, true);
        }
        else {
            cb(new Error('Only Excel files are allowed'));
        }
    }
});
// Mock data for wells
const mockWells = [
    { id: '1', name: 'Well A', depth: 5001, location: 'North Field', status: 'Active' },
    { id: '2', name: 'Well AA', depth: 4500, location: 'East Block', status: 'Active' },
    { id: '3', name: 'Well AAA', depth: 5200, location: 'South Ridge', status: 'Completed' },
    { id: '4', name: 'Well B', depth: 4800, location: 'West Valley', status: 'Drilling' },
    { id: '5', name: 'Well C', depth: 5500, location: 'Central Plain', status: 'Active' },
];
// In-memory storage for drilling data (in production, use a database)
let drillingData = [];
// Routes
app.get('/api/wells', (req, res) => {
    res.json(mockWells);
});
app.get('/api/wells/:id', (req, res) => {
    const well = mockWells.find(w => w.id === req.params.id);
    if (!well) {
        return res.status(404).json({ error: 'Well not found' });
    }
    res.json(well);
});
app.post('/api/upload', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        // Read the Excel file
        const workbook = xlsx_1.default.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = xlsx_1.default.utils.sheet_to_json(worksheet);
        // Process and store the data
        drillingData = jsonData.map((row) => ({
            depth: parseFloat(row.DEPTH) || 0,
            sh: parseFloat(row['%SH']) || 0,
            ss: parseFloat(row['%SS']) || 0,
            ls: parseFloat(row['%LS']) || 0,
            dol: parseFloat(row['%DOL']) || 0,
            anh: parseFloat(row['%ANH']) || 0,
            coal: parseFloat(row['%Coal']) || 0,
            salt: parseFloat(row['%Salt']) || 0,
            dt: parseFloat(row.DT) || 0,
            gr: parseFloat(row.GR) || 0,
        }));
        res.json({
            message: 'File uploaded successfully',
            filename: req.file.filename,
            dataPoints: drillingData.length,
            data: drillingData.slice(0, 10) // Return first 10 rows as preview
        });
    }
    catch (error) {
        console.error('Error processing file:', error);
        res.status(500).json({ error: 'Error processing file' });
    }
});
app.get('/api/drilling-data', (req, res) => {
    res.json(drillingData);
});
app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }
        // Create context from drilling data
        const dataContext = drillingData.length > 0 ?
            `Current drilling data contains ${drillingData.length} data points with depths ranging from ${Math.min(...drillingData.map(d => d.depth))} to ${Math.max(...drillingData.map(d => d.depth))} feet. The data includes rock composition, DT (Delta Time), and GR (Gamma Ray) measurements.` :
            'No drilling data has been uploaded yet.';
        const systemMessage = `You are an AI assistant for an oil drilling dashboard. You help analyze drilling data and answer questions about well operations. ${dataContext}`;
        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                { role: "system", content: systemMessage },
                { role: "user", content: message }
            ],
            max_tokens: 500,
            temperature: 0.7,
        });
        const response = completion.choices[0].message.content;
        res.json({ response });
    }
    catch (error) {
        console.error('Error calling OpenAI:', error);
        res.status(500).json({ error: 'Error processing chat request' });
    }
});
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
//# sourceMappingURL=index.js.map