import editions from "./library-pdf-editions.json";

export const LIBRARY_PDF_BUCKET = "veritas-library-pdfs";

export interface LibraryPdfEdition {
  sha256: string;
  license: string;
  publisher: string;
  year: string;
  credit: string;
  sourceUrl: string;
  licenseUrl?: string;
}

const catalog: Readonly<Record<string, LibraryPdfEdition>> = editions;

export function getLibraryPdfEdition(docCode: string): LibraryPdfEdition | undefined {
  return Object.hasOwn(catalog, docCode) ? catalog[docCode] : undefined;
}

export function getLibraryPdfPath(docCode: string, edition: LibraryPdfEdition) {
  return `${docCode}/${edition.sha256}.pdf`;
}
