/**
 * Escapes a single CSV field according to RFC 4180.
 */
const escapeCsvValue = (value) => {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

/**
 * Triggers a browser download of applications as a formatted CSV spreadsheet.
 * Zero external libraries required.
 */
export const exportApplicationsToCsv = (applications = []) => {
  const headers = [
    'Company Name',
    'Job Role',
    'Job Type',
    'Location',
    'Application Date',
    'Status',
    'Application Link',
    'Job Description',
    'Notes',
  ];

  const rows = applications.map((app) => {
    const formattedDate = app.applicationDate
      ? new Date(app.applicationDate).toISOString().split('T')[0]
      : '';

    return [
      app.companyName,
      app.jobRole,
      app.jobType,
      app.location,
      formattedDate,
      app.status,
      app.applicationLink,
      app.jobDescription,
      app.notes,
    ]
      .map(escapeCsvValue)
      .join(',');
  });

  // Prefix UTF-8 BOM so Microsoft Excel opens special characters properly
  const csvContent = `\uFEFF${headers.join(',')}\n${rows.join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  const today = new Date().toISOString().split('T')[0];
  link.href = url;
  link.setAttribute('download', `trackhire-applications-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
