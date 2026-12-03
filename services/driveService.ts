export interface DriveFile {
  id: string;
  name: string;
  thumbnailLink: string;
  webViewLink?: string;
  createdTime?: string;
}

export class DriveApiError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
    this.name = 'DriveApiError';
  }
}

export const WEEKLY_REPORT_FOLDER_ID = '1K27iyUSy7hER-oo2qmHairwEAA2dpwsy';
export const LATEST_WEEKLY_REPORT_FALLBACK_URL = 'https://drive.google.com/file/d/1CKseiRJTkQpHtj1Fjc_8Mio3IGoLVnPn/view';

export const fetchLatestWeeklyReport = async (folderId: string = WEEKLY_REPORT_FOLDER_ID): Promise<string> => {
  try {
    const res = await fetch(`/api/drive/latest-weekly-report?folderId=${folderId}`);
    if (res.ok) {
      const data = await res.json();
      if (data?.viewLink) {
        return data.viewLink;
      }
    }
  } catch {
    // Fallback to direct view link
  }

  return LATEST_WEEKLY_REPORT_FALLBACK_URL;
};

export const fetchLatestDriveImages = async (_folderId?: string): Promise<DriveFile[]> => {
  return [];
};

export interface DriveReportFile {
  id: string;
  name: string;
  webViewLink?: string;
  createdTime?: string;
}

export const fetchRecentDailyReports = async (_folderId?: string): Promise<DriveReportFile[]> => {
  return [];
};
