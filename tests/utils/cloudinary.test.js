import { describe, it, expect } from 'vitest';
import { extractPublicId, isCloudinaryImage, destroyAsset } from '../../utils/cloudinary.js';

describe('Cloudinary Utils', () => {
  describe('isCloudinaryImage', () => {
    it('returns true for valid Cloudinary URLs in our namespace', () => {
      const url = 'https://res.cloudinary.com/duacqzjyv/image/upload/v1784727045/abbas-sk-portfolio/projects/abc123.webp';
      expect(isCloudinaryImage(url)).toBe(true);
    });

    it('returns false for local paths', () => {
      expect(isCloudinaryImage('/assets/approach.png')).toBe(false);
    });

    it('returns false for empty/null values', () => {
      expect(isCloudinaryImage('')).toBe(false);
      expect(isCloudinaryImage(null)).toBe(false);
      expect(isCloudinaryImage(undefined)).toBe(false);
    });

    it('returns false for external Cloudinary URLs (wrong namespace)', () => {
      const url = 'https://res.cloudinary.com/other-cloud/image/upload/v123/foreign/project.jpg';
      expect(isCloudinaryImage(url)).toBe(false);
    });

    it('returns false for non-upload Cloudinary URLs', () => {
      const url = 'https://res.cloudinary.com/duacqzjyv/raw/fetch/abbas-sk-portfolio/doc.pdf';
      expect(isCloudinaryImage(url)).toBe(false);
    });
  });

  describe('extractPublicId', () => {
    it('extracts public_id from a valid Cloudinary URL', () => {
      const url = 'https://res.cloudinary.com/duacqzjyv/image/upload/v1784727045/abbas-sk-portfolio/projects/abc123.webp';
      expect(extractPublicId(url)).toBe('abbas-sk-portfolio/projects/abc123');
    });

    it('strips query strings and transformations', () => {
      const url = 'https://res.cloudinary.com/duacqzjyv/image/upload/v1784727045/abbas-sk-portfolio/hero/image.png?w=800';
      expect(extractPublicId(url)).toBe('abbas-sk-portfolio/hero/image');
    });

    it('returns null for local paths', () => {
      expect(extractPublicId('/assets/approach.png')).toBe(null);
    });

    it('returns null for URLs outside our namespace', () => {
      const url = 'https://res.cloudinary.com/duacqzjyv/image/upload/v123/foreign-namespace/file.jpg';
      expect(extractPublicId(url)).toBe(null);
    });
  });

  describe('destroyAsset', () => {
    it('skips non-Cloudinary URLs gracefully', async () => {
      const result = await destroyAsset('/assets/approach.png');
      expect(result).toEqual({ ok: true, skipped: true });
    });

    it('skips empty/null URLs gracefully', async () => {
      expect(await destroyAsset('')).toEqual({ ok: true, skipped: true });
      expect(await destroyAsset(null)).toEqual({ ok: true, skipped: true });
    });

    // Note: actual Cloudinary API calls would require mocking; these tests
    // verify the ownership guards and graceful degradation only
  });
});
