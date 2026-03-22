// Upload service — S3-ready abstraction
// Phase 1: mocked with simulated delay and progress
// Phase 2: GET /api/upload/signed-url → PUT directly to S3

export interface UploadResult {
  key: string;
  url: string;
  name: string;
  size_bytes: number;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percent: number;
}

export const uploadService = {
  /**
   * Upload a file. Phase 1: simulated. Phase 2: replace body with:
   *   const { signed_url, key } = await apiClient.post('/upload/signed-url/', { filename, content_type })
   *   await axios.put(signed_url, file, { headers: { 'Content-Type': file.type }, onUploadProgress })
   */
  upload: async (
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResult> => {
    // Simulate chunked upload progress
    const totalChunks = 10;
    for (let i = 1; i <= totalChunks; i++) {
      await delay(200);
      onProgress?.({
        loaded: (file.size / totalChunks) * i,
        total: file.size,
        percent: Math.round((i / totalChunks) * 100),
      });
    }

    return {
      key: `uploads/${Date.now()}_${file.name}`,
      url: URL.createObjectURL(file),
      name: file.name,
      size_bytes: file.size,
    };
  },
};

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
