import { Controller, Get, Post, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { BarcodeService } from './barcode.service';

@Controller('barcode')
export class BarcodeController {
  constructor(private readonly service: BarcodeService) {}

  // tạo string barcode
  @Post('generate')
  generate() {
    const code = this.service.generateRandomCode();
    return { barcode: code };
  }

  // trả PNG barcode
  @Get('image')
  async getImage(@Query('code') code: string, @Res() res: Response) {
    if (!code) {
      return res.status(400).json({ message: 'Missing code' });
    }

    const png = await this.service.generatePng(code);
    res.setHeader('Content-Type', 'image/png');
    return res.send(png);
  }
}
