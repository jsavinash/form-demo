import multer, { FileFilterCallback } from 'multer';
import path from 'path';
import { Request } from 'express';

// Ensure upload directories exist
const uploadDirs: Record<string, string> = {
    images: path.join(__dirname, '../uploads/images'),
    videos: path.join(__dirname, '../uploads/videos'),
    processFiles: path.join(__dirname, '../uploads/process'),
};

Object.values(uploadDirs).forEach((dir) => {
    if (!require('fs').existsSync(dir)) {
        require('fs').mkdirSync(dir, { recursive: true });
    }
});

const storage = multer.diskStorage({
    destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
        let dir = uploadDirs.processFiles;
        if (file.fieldname === 'images') {
            dir = uploadDirs.images;
        } else if (file.fieldname === 'videos') {
            dir = uploadDirs.videos;
        }
        cb(null, dir);
    },
    filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    },
});

const fileFilter = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const allowedImageTypes = ['image/png', 'image/jpg', 'image/jpeg'];
    const allowedVideoTypes = ['video/mp4', 'video/webm'];
    const allowedProcessTypes = [
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv',
    ];

    if (file.fieldname === 'images' && allowedImageTypes.includes(file.mimetype)) {
        return cb(null, true);
    }
    if (file.fieldname === 'videos' && allowedVideoTypes.includes(file.mimetype)) {
        return cb(null, true);
    }
    if (file.fieldname === 'processFiles' && allowedProcessTypes.includes(file.mimetype)) {
        return cb(null, true);
    }

    cb(new Error('Invalid file type for field: ' + file.fieldname));
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 100 * 1024 * 1024, // 100 MB max
    },
});

export default upload;
