import { Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class UploadService {
  /**
   * Upload an image file and return its URL.
   * Currently returns a mock URL. Replace with Cloudinary implementation when ready.
   */
  async uploadImage(file: Express.Multer.File): Promise<{ url: string }> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Validate file type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.',
      );
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException('File size exceeds 5MB limit');
    }

    // Mock URL for now - generates a unique placeholder URL
    const timestamp = Date.now();
    const mockUrl = `https://placeholder.recipes/uploads/${timestamp}-${file.originalname}`;

    return { url: mockUrl };

    // ============================================================
    // CLOUDINARY IMPLEMENTATION (uncomment when ready)
    // ============================================================
    //
    // import { v2 as cloudinary } from 'cloudinary';
    // import { ConfigService } from '@nestjs/config';
    //
    // // In constructor:
    // // constructor(private config: ConfigService) {
    // //   cloudinary.config({
    // //     cloud_name: this.config.get('CLOUDINARY_CLOUD_NAME'),
    // //     api_key: this.config.get('CLOUDINARY_API_KEY'),
    // //     api_secret: this.config.get('CLOUDINARY_API_SECRET'),
    // //   });
    // // }
    //
    // const result = await new Promise<any>((resolve, reject) => {
    //   const uploadStream = cloudinary.uploader.upload_stream(
    //     {
    //       folder: 'recipes',
    //       transformation: [
    //         { width: 1200, height: 800, crop: 'limit' },
    //         { quality: 'auto' },
    //         { fetch_format: 'auto' },
    //       ],
    //     },
    //     (error, result) => {
    //       if (error) reject(error);
    //       else resolve(result);
    //     },
    //   );
    //   uploadStream.end(file.buffer);
    // });
    //
    // return { url: result.secure_url };
  }
}
