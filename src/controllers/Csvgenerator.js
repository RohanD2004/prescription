import fs from 'fs';
import path from 'path';

// CONFIGURATION: Set the folder where you want to save CSVs
const SAVE_DIRECTORY = 'C:/Marg_Imports'; 

// Ensure directory exists on startup
if (!fs.existsSync(SAVE_DIRECTORY)) {
    fs.mkdirSync(SAVE_DIRECTORY, { recursive: true });
}

export const generate_csv = async (req, res) => {
    try {
        const data = req.body;

        if (!data || !data.items) {
            return res.status(400).send("Invalid JSON data received.");
        }

        // --- STEP 1: CLEANUP PREVIOUS FILES ---
        const existingFiles = fs.readdirSync(SAVE_DIRECTORY);
        for (const file of existingFiles) {
            const filePathToDelete = path.join(SAVE_DIRECTORY, file);
            if (file.endsWith('.csv')) {
                fs.unlinkSync(filePathToDelete);
                console.log(`Deleted old file: ${file}`);
            }
        }

        let csvContent = "";

        // --- STEP 2: CREATE LEADING EMPTY ROWS ---
        // Shifting all rows by adding a leading comma so Column A stays empty
        for (let i = 0; i < 9; i++) {
            csvContent += ",,,,,,,,,, \n"; 
        }

        // --- STEP 3: ADD HEADER ROW (Starts at Column B) ---
        csvContent += ",Products,Packs,Batch,Exp_date,Qty,FreeQty,P.RATE,Mrp,Disc,GST%\n";

        // --- STEP 4: ADD DATA ROWS (Starts at Column B) ---
        data.items.forEach(item => {
            const row = [
                "",                         // Empty string for Column A
                `"${item.name || ''}"`,     // Column B
                `"${item.pack || ''}"`,     // Column C
                `"${item.batch || ''}"`,    // Column D
                `"${item.exp || ''}"`,      // Column E
                item.qty || 0,              // Column F
                item.free || 0,             // Column G
                item.rate || 0,             // Column H
                item.mrp || 0,              // Column I
                item.disc || 0,             // Column J
                item.gst || 0               // Column K
            ].join(",");
            csvContent += row + "\n";
        });

        // --- STEP 5: SAVE FILE ---
        const fileName = `latest_purchase.csv`; 
        const finalPath = path.join(SAVE_DIRECTORY, fileName);

        fs.writeFileSync(finalPath, csvContent);

        console.log(`[SUCCESS] Saved: ${fileName} to ${SAVE_DIRECTORY}`);
        res.status(200).json({ status: "success", message: "CSV Saved", file: fileName });

    } catch (error) {
        console.error("[ERROR]", error);
        res.status(500).send("Internal Server Error");
    }
}