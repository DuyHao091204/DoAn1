import { Injectable } from '@nestjs/common';
import * as bwipjs from 'bwip-js';

@Injectable()
export class BarcodeService {
  generateRandomCode(): string {
    return Array.from({ length: 13 }, () =>
      Math.floor(Math.random() * 10).toString(),
    ).join('');
  }

  async generatePng(barcode: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      bwipjs.toBuffer(
        {
          bcid: 'code128',
          text: barcode,

          includetext: true,
          textxalign: 'center',
          textsize: 9,

          scale: 3,
          height: 12,

          paddingtop: 5,
          paddingbottom: 5,
        },
        (err: Error, png: Buffer) => {
          if (err) return reject(err);
          resolve(png);
        },
      );
    });
  }
}
