import jsPDF from 'jspdf';
import { ProcessedImage, PdfSettings, PageSize, PageOrientation } from '../types';

export const generatePdf = async (images: ProcessedImage[], settings: PdfSettings): Promise<void> => {
  const doc = new jsPDF({
    orientation: settings.orientation,
    unit: 'mm',
    compress: true,
    format: settings.pageSize === PageSize.FIT_IMAGE && settings.imagesPerPage > 1 ? 'a4' : undefined
  });

  // Helper to load image and handle rotation canvas
  const getRotatedImage = (img: ProcessedImage): Promise<{ dataUrl: string, w: number, h: number }> => {
    return new Promise((resolve) => {
      const image = new Image();
      image.src = img.previewUrl;
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // If rotated 90 or 270, swap dimensions
        const isVertical = img.rotation === 90 || img.rotation === 270;
        canvas.width = isVertical ? image.height : image.width;
        canvas.height = isVertical ? image.width : image.height;

        if (ctx) {
          ctx.translate(canvas.width / 2, canvas.height / 2);
          ctx.rotate((img.rotation * Math.PI) / 180);
          ctx.drawImage(image, -image.width / 2, -image.height / 2);
          resolve({ dataUrl: canvas.toDataURL('image/jpeg', 0.8), w: canvas.width, h: canvas.height });
        } else {
             // Fallback if context fails
             resolve({ dataUrl: img.previewUrl, w: image.width, h: image.height });
        }
      };
    });
  };

  // Add Metadata
  doc.setProperties({
    title: settings.title,
    subject: settings.subject,
    creator: 'SnapCompile PDF',
  });

  const imagesPerPage = settings.imagesPerPage || 1;
  let rows = 1;
  let cols = 1;

  // Calculate Grid Logic
  if (imagesPerPage > 1) {
    const isPortrait = settings.orientation === PageOrientation.PORTRAIT;
    if (isPortrait) {
      // Portrait preference (Usually more rows than cols)
      switch(imagesPerPage) {
        case 2: rows = 2; cols = 1; break;
        case 4: rows = 2; cols = 2; break;
        case 6: rows = 3; cols = 2; break;
        case 8: rows = 4; cols = 2; break;
        case 9: rows = 3; cols = 3; break;
        case 12: rows = 4; cols = 3; break;
        case 16: rows = 4; cols = 4; break;
        default: rows = Math.ceil(Math.sqrt(imagesPerPage)); cols = Math.ceil(imagesPerPage / rows);
      }
    } else {
      // Landscape preference (Usually more cols than rows)
      switch(imagesPerPage) {
        case 2: rows = 1; cols = 2; break;
        case 4: rows = 2; cols = 2; break;
        case 6: rows = 2; cols = 3; break;
        case 8: rows = 2; cols = 4; break;
        case 9: rows = 3; cols = 3; break;
        case 12: rows = 3; cols = 4; break;
        case 16: rows = 4; cols = 4; break;
        default: cols = Math.ceil(Math.sqrt(imagesPerPage)); rows = Math.ceil(imagesPerPage / cols);
      }
    }
  }

  const gap = 2; // 2mm internal gap between grid items

  for (let i = 0; i < images.length; i++) {
    const posInPage = i % imagesPerPage;

    // Add new page if we filled the previous one
    if (i > 0 && posInPage === 0) {
      doc.addPage();
    }

    const imgData = await getRotatedImage(images[i]);
    
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = settings.margin;

    const usablePageWidth = pageWidth - (margin * 2);
    const usablePageHeight = pageHeight - (margin * 2);

    // Calculate grid cell dimensions
    const cellWidth = usablePageWidth / cols;
    const cellHeight = usablePageHeight / rows;

    // Calculate coordinates for current cell
    const currentRow = Math.floor(posInPage / cols);
    const currentCol = posInPage % cols;

    // Determine cell drawing area (accounting for small gap in collages)
    // If strictly 1 image per page, no gap needed inside the margin.
    const effectiveGap = imagesPerPage > 1 ? gap : 0;
    
    const cellUsableWidth = cellWidth - effectiveGap;
    const cellUsableHeight = cellHeight - effectiveGap;

    // Calculate top-left of the cell
    const cellXBase = margin + (currentCol * cellWidth) + (effectiveGap / 2);
    const cellYBase = margin + (currentRow * cellHeight) + (effectiveGap / 2);

    // Calculate scaling to fit image within cell
    const imgRatio = imgData.w / imgData.h;
    const cellRatio = cellUsableWidth / cellUsableHeight;

    let finalW, finalH;

    if (settings.pageSize === PageSize.FIT_IMAGE && imagesPerPage === 1) {
       // Special case: "Fit to Image" is selected AND we are doing 1 image per page.
       // We try to respect the aspect ratio logic from before or just fit logic.
       // Note: In new jsPDF init, we might have defaulted to A4 if imagesPerPage > 1, 
       // but here we are in 1-up mode, so standard logic applies.
       if (imgRatio > cellRatio) {
         finalW = cellUsableWidth;
         finalH = cellUsableWidth / imgRatio;
       } else {
         finalH = cellUsableHeight;
         finalW = cellUsableHeight * imgRatio;
       }
    } else {
        // Standard contain logic
        if (imgRatio > cellRatio) {
            finalW = cellUsableWidth;
            finalH = cellUsableWidth / imgRatio;
        } else {
            finalH = cellUsableHeight;
            finalW = cellUsableHeight * imgRatio;
        }
    }

    // Center the image in the cell
    const x = cellXBase + (cellUsableWidth - finalW) / 2;
    const y = cellYBase + (cellUsableHeight - finalH) / 2;

    doc.addImage(imgData.dataUrl, 'JPEG', x, y, finalW, finalH);
  }

  doc.save(settings.filename || 'document.pdf');
};