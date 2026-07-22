import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());

// Webhook Raw Parsing (Can eventually be moved to /middleware)
app.use('/webhooks', express.raw({ type: '*/*' }), (req, res, next) => {
    req.rawBody = req.body;
    next();
});

app.use(express.json());

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'payment-hub' });
});

app.listen(PORT, () => {
    console.log(`🚀 Payment Hub running on port ${PORT}`);
});