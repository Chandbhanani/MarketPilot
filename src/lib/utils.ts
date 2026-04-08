/**
 * Triggers a browser print dialog.
 */
export const printPage = () => {
  if (typeof window !== 'undefined') {
    window.print();
  }
};

/**
 * Triggers a file download for text/plain (CSV/JSON/etc)
 */
export const downloadFile = (filename: string, content: string, type: string = 'text/csv') => {
  if (typeof window === 'undefined') return;
  
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
