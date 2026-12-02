import { describe, expect, it } from 'vitest';
import {
  detectImageMagicBytes,
  detectMediaMagicBytes,
  validateUploadImage,
  validateUploadMedia,
} from './neon-storage';

describe('neon-storage validation', () => {
  it('detects PNG magic bytes', () => {
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect(detectImageMagicBytes(pngHeader)).toBe('image/png');
    const res = validateUploadImage(pngHeader, 'image/png');
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.ext).toBe('png');
    }
  });

  it('detects MP4 and WebM video magic bytes', () => {
    const mp4Header = Buffer.from([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32]);
    expect(detectMediaMagicBytes(mp4Header)).toBe('video/mp4');
    const mp4Res = validateUploadMedia(mp4Header, 'video/mp4');
    expect(mp4Res.valid).toBe(true);
    if (mp4Res.valid) {
      expect(mp4Res.kind).toBe('video');
      expect(mp4Res.ext).toBe('mp4');
    }

    const webmHeader = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0x01, 0, 0, 0]);
    expect(detectMediaMagicBytes(webmHeader)).toBe('video/webm');
  });

  it('rejects disguised non-media payloads', () => {
    const fakeSvg = Buffer.from('<svg onload=alert(1)>', 'utf8');
    const res = validateUploadImage(fakeSvg, 'image/png');
    expect(res.valid).toBe(false);
  });
});
