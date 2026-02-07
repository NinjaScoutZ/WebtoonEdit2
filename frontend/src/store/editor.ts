import { create } from 'zustand';
import { api } from '@/lib/api';

export interface Detection {
    id: string;
    bbox: number[]; // [x1, y1, x2, y2]
    confidence: number;
    class: string;
    text?: string;
}

export interface OCRResult {
    id: string;
    text: string;
    confidence: number;
    bbox: number[] | null;
}

export interface PageInfo {
    fileId: string;
    filename: string;
    url: string;
    thumbnail?: string;
    detections?: Detection[];
    ocrResults?: OCRResult[];
}

interface EditorState {
    fileId: string | null;
    projectId: string | null;
    imageUrl: string | null;
    detections: Detection[];
    ocrResults: OCRResult[];
    isProcessing: boolean;
    scale: number;

    // Multi-page support
    pages: PageInfo[];
    currentPageIndex: number;

    setFile: (fileId: string, url: string, projectId?: string) => void;
    setDetections: (detections: Detection[]) => void;
    setOCRResults: (results: OCRResult[]) => void;
    setScale: (scale: number) => void;
    runDetection: () => Promise<void>;
    runOCR: (language?: string) => Promise<void>;

    // Multi-page functions
    setPages: (pages: PageInfo[]) => void;
    setCurrentPage: (index: number) => void;
    nextPage: () => void;
    previousPage: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
    fileId: null,
    projectId: null,
    imageUrl: null,
    detections: [],
    ocrResults: [],
    isProcessing: false,
    scale: 1,
    pages: [],
    currentPageIndex: 0,

    setFile: (fileId, url, projectId) => set({ fileId, imageUrl: url, projectId: projectId || null }),
    setDetections: (detections) => set({ detections }),
    setOCRResults: (results) => set({ ocrResults: results }),
    setScale: (scale) => set({ scale }),

    setPages: (pages) => set({ pages, currentPageIndex: 0 }),
    setCurrentPage: (index) => {
        const { pages } = get();
        if (index >= 0 && index < pages.length) {
            const page = pages[index];
            set({
                currentPageIndex: index,
                fileId: page.fileId,
                imageUrl: page.url,
                detections: page.detections || [],
                ocrResults: page.ocrResults || []
            });
        }
    },
    nextPage: () => {
        const { currentPageIndex, pages } = get();
        if (currentPageIndex < pages.length - 1) {
            get().setCurrentPage(currentPageIndex + 1);
        }
    },
    previousPage: () => {
        const { currentPageIndex } = get();
        if (currentPageIndex > 0) {
            get().setCurrentPage(currentPageIndex - 1);
        }
    },

    runDetection: async () => {
        const { fileId, projectId } = get();
        if (!fileId) return;

        set({ isProcessing: true });
        try {
            const res = await api.post('/api/detect', {
                file_id: fileId,
                project_id: projectId,
                model: 'default', // Using default (ONNX)
                conf_threshold: 0.25
            });

            set({ detections: res.data.detections });
        } catch (error) {
            console.error('Detection failed', error);
            alert('Detection failed');
        } finally {
            set({ isProcessing: false });
        }
    },

    runOCR: async (language = 'jpn') => {
        const { fileId, projectId, detections } = get();
        if (!fileId) return;

        set({ isProcessing: true });
        try {
            // Pass detections to OCR for region-specific recognition
            const res = await api.post('/api/ocr', {
                file_id: fileId,
                project_id: projectId,
                language: language,
                detections: detections.length > 0 ? detections : null
            });

            set({ ocrResults: res.data.results });

            // Also update detections with OCR text
            const updatedDetections = detections.map(det => {
                const ocrMatch = res.data.results.find((r: OCRResult) => r.id === det.id);
                if (ocrMatch) {
                    return { ...det, text: ocrMatch.text };
                }
                return det;
            });
            set({ detections: updatedDetections });

        } catch (error) {
            console.error('OCR failed', error);
            alert('OCR failed. Make sure OCR service is running on http://localhost:2322');
        } finally {
            set({ isProcessing: false });
        }
    }
}));
