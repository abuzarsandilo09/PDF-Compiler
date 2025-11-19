export interface ProcessedImage {
  id: string;
  file: File;
  previewUrl: string;
  rotation: number; // in degrees (0, 90, 180, 270)
  width: number;
  height: number;
}

export enum PageSize {
  A4 = 'a4',
  LETTER = 'letter',
  FIT_IMAGE = 'fit',
}

export enum PageOrientation {
  PORTRAIT = 'p',
  LANDSCAPE = 'l',
}

export interface PdfSettings {
  pageSize: PageSize;
  orientation: PageOrientation;
  margin: number; // mm
  imagesPerPage: number; // 1, 2, 4, 6, 8, 9, etc.
  title: string;
  subject: string;
  filename: string;
}

export interface AIAnalysisResult {
  title: string;
  subject: string;
  filename: string;
}