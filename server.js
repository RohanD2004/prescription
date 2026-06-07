import dotenv from 'dotenv';
import app from './src/app.js';
import { v2 as cloudinary } from 'cloudinary';

dotenv.config();

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';



const server = app.listen(PORT,'0.0.0.0' ,() => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`⚙️  Environment: ${NODE_ENV}`);
  console.log(`🔗 Health check: http://localhost:${PORT}`);
  console.log(`📝 Logs: ${NODE_ENV === 'production' ? 'logs/' : 'console'}`);
});



