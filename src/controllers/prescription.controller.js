import dotenv from 'dotenv';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
dotenv.config();
// 1. Configure Cloudinary Credentials
// (Best practice: Keep these in a .env file)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'your_cloud_name',
  api_key: process.env.API_KEY || 'your_api_key',
  api_secret: process.env.API_SECRET || 'your_api_secret'
});



export const upload_invoice = async (req, res) => {
  try {
    let fileStr = "";

    // 1. Check if it's a file from Multer (Multipart/form-data)
    if (req.file) {
      fileStr = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    } 
    // 2. Check if it's a Base64 string from the Android App (JSON body)
    else if (req.body.img) {
      fileStr = req.body.img; 
      // Ensure it starts with "data:image/..." if the app doesn't send it
      if (!fileStr.startsWith('data:')) {
        fileStr = `data:image/jpeg;base64,${fileStr}`;
      }
    }

    // Validation
    if (!fileStr) {
      return res.status(400).json({ success: false, message: 'No image data provided.' });
    }

    const { invoice_no, date } = req.body;

    // 3. Upload to Cloudinary
    // IMPORTANT: Pass the string directly. DO NOT use path.join() or fs.open()
    const uploadResponse = await cloudinary.uploader.upload(fileStr, {
      folder: 'invoices',
      context: `invoice_no=${invoice_no}|date=${date}`,
    });

    return res.status(200).json({
      success: true,
      data: {
        image_url: uploadResponse.secure_url,
        invoice_no,
        date
      }
    });

  } catch (error) {
    console.error('Upload Error:', error);
    // This catches the ENAMETOOLONG if you accidentally tried to use fs
    return res.status(500).json({ 
      success: false, 
      message: 'Upload failed',
      error: error.message 
    });
  }
}
// Add this function alongside your upload_invoice function
export const get_invoices = async (req, res) => {
  try {
    const { invoice_no, date } = req.query;

    // 1. Build the search query dynamically based on conditions
    let searchExpression = 'resource_type:image AND folder:invoices';

    if (invoice_no) {
      searchExpression += ` AND context.invoice_no:${invoice_no}`;
    }

    if (date) {
      searchExpression += ` AND context.date:${date}`;
    }

    // 2. Execute search query against Cloudinary
    const result = await cloudinary.search
      .expression(searchExpression)
      .with_field('context') // Ensures Cloudinary returns the stored invoice metadata
      .sort_by('created_at', 'desc')
      .max_results(50) // Adjust limit as needed
      .execute();

    // 3. Format the response data cleanly for your frontend
    const invoices = result.resources.map(asset => ({
      public_id: asset.public_id,
      image_url: asset.secure_url,
      uploaded_at: asset.created_at,
      // Fallback safely if context fields are missing
      invoice_no: asset.context?.invoice_no || null,
      date: asset.context?.date || null
    }));

    return res.status(200).json({
      success: true,
      count: invoices.length,
      data: invoices
    });

  } catch (error) {
    console.error('Search Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve invoice images.',
      error: error.message
    });
  }
};


