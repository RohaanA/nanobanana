
/**
 * Converts a File object to a base64 encoded string.
 * @param file The file to convert.
 * @returns A promise that resolves with the base64 string and mime type.
 */
export const fileToBase64 = (file: File): Promise<{ base64: string, mimeType: string }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // The result includes the data URL prefix (e.g., "data:image/png;base64,"),
            // which we need to strip out for the API but keep for displaying the image.
            // For simplicity, we will pass the full data URL and extract it where needed.
            // The API requires just the base64 part.
            const base64Data = result.split(',')[1];
            if (base64Data) {
                 resolve({ base64: base64Data, mimeType: file.type });
            } else {
                reject(new Error('Failed to read file as base64.'));
            }
        };
        reader.onerror = (error) => reject(error);
    });
};
