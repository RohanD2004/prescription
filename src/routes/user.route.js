import { Router } from 'express';
import multer from 'multer';
import { upload_invoice ,get_invoices} from "../controllers/prescription.controller.js";
import {generate_csv} from "../controllers/Csvgenerator.js";

const router = Router();

// 1. Configure Multer right here (Memory storage is fine)
const storage = multer.memoryStorage();
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 5MB limit
});

// 2. The route
router.post("/upload", upload.single('img'), upload_invoice);
// GET route for searching with filters
router.get("/invoices", get_invoices);

router.post("/generate-csv", generate_csv);
export default router;