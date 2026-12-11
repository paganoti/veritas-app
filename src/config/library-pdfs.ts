import editions from "./library-pdf-editions.json";
import published from "./library-pdf-published.json";

export const LIBRARY_PDF_BUCKET = "veritas-library-pdfs";

export interface LibraryPdfEdition {
  sha256: string;
  license: string;
  publisher?: string;
  year?: string;
  credit: string;
  sourceUrl?: string;
  licenseUrl?: string;
  ownerAuthorized?: boolean;
}

const catalog: Readonly<Record<string, LibraryPdfEdition>> = editions;
const ownerAuthorized: Readonly<Record<string, string>> = published;

export function getLibraryPdfEdition(docCode: string): LibraryPdfEdition | undefined {
  if (Object.hasOwn(catalog, docCode)) return catalog[docCode];
  if (!Object.hasOwn(ownerAuthorized, docCode)) return undefined;
  return {
    sha256: ownerAuthorized[docCode],
    license: "Distribuição autorizada",
    credit: "A publicação integral foi autorizada pelos titulares, conforme confirmação do responsável pelo acervo.",
    ownerAuthorized: true,
  };
}

export function getLibraryPdfPath(docCode: string, edition: LibraryPdfEdition) {
  const folder = edition.ownerAuthorized ? "editions" : docCode;
  return `${folder}/${edition.sha256}.pdf`;
}
