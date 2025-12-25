// Static thumbnails mapping for series
// Used for continue watching section

const seriesThumbnails: { [key: string]: any } = {
  '24-hours-romance': require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.40 (3).jpeg'),
  '24 hours romance': require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.40 (3).jpeg'),
  'breakup-confession': require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.39.jpeg'),
  'breakup confession': require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.39.jpeg'),
  'break up confession': require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.39.jpeg'),
  'accidental-model': require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.39 (2).jpeg'),
  'accidental model': require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.39 (2).jpeg'),
  '10th-class': require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.40 (1).jpeg'),
  '10th class and pregnant': require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.40 (1).jpeg'),
  'local-celebrity': require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.40 (2).jpeg'),
  'local celebrity': require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.40 (2).jpeg'),
};

// Get series thumbnail by series ID or title
export const getSeriesThumbnail = (seriesId?: string, seriesTitle?: string): any => {
  // Try by seriesId first
  if (seriesId) {
    const key = seriesId.toLowerCase().replace(/\s+/g, '-');
    if (seriesThumbnails[key]) {
      return seriesThumbnails[key];
    }
  }
  
  // Try by seriesTitle
  if (seriesTitle) {
    const titleLower = seriesTitle.toLowerCase().trim();
    
    // Try exact match first
    if (seriesThumbnails[titleLower]) {
      return seriesThumbnails[titleLower];
    }
    
    // Try with dashes
    const titleKey = titleLower.replace(/\s+/g, '-');
    if (seriesThumbnails[titleKey]) {
      return seriesThumbnails[titleKey];
    }
    
    // Try partial matches
    for (const [key, thumbnail] of Object.entries(seriesThumbnails)) {
      const keyLower = key.toLowerCase();
      if (titleLower.includes(keyLower) || keyLower.includes(titleLower)) {
        return thumbnail;
      }
    }
  }
  
  return null;
};

