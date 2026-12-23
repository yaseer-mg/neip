import { parse as parseCsvSync } from "csv-parse/sync";
import * as XLSX from "xlsx";
import type { DatasetType, ParsedFile, RawRow } from "../../types/rows.js";
import { mapHeaders } from "./headerMap.js";

export class FileParseError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "FileParseError";
    this.code = code;
  }
}

function cellToString(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value).trim();
}

function normalizeRows(
  headers: string[],
  matrix: unknown[][],
  datasetType: DatasetType,
): ParsedFile {
  const { mapping, unrecognised, missingRequired } = mapHeaders(headers, datasetType);

  if (missingRequired.length > 0) {
    throw new FileParseError(
      "MISSING_COLUMNS",
      `Missing required columns: ${missingRequired.join(", ")}`,
    );
  }

  const rows: RawRow[] = [];
  for (let index = 0; index < matrix.length; index += 1) {
    const line = matrix[index];
    const cells: Record<string, string> = {};
    let hasValue = false;
    for (let col = 0; col < headers.length; col += 1) {
      const canonical = mapping[headers[col]];
      if (!canonical) continue;
      const value = cellToString(line[col]);
      cells[canonical] = value;
      if (value !== "") hasValue = true;
    }
    if (hasValue) {
      rows.push({ rowNumber: index + 2, cells });
    }
  }

  return { rows, columns: headers, unrecognisedColumns: unrecognised };
}

function parseXlsx(buffer: Buffer, datasetType: DatasetType): ParsedFile {
  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(buffer, { type: "buffer" });
  } catch {
    throw new FileParseError("PARSE_ERROR", "Could not read the Excel workbook");
  }

  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    throw new FileParseError("EMPTY_FILE", "The workbook has no sheets");
  }
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[sheetName], {
    header: 1,
    defval: "",
    blankrows: true,
    raw: true,
  });
  if (matrix.length === 0) {
    throw new FileParseError("EMPTY_FILE", "The sheet is empty");
  }
  const headers = matrix[0].map(cellToString);
  return normalizeRows(headers, matrix.slice(1), datasetType);
}

function parseCsv(buffer: Buffer, datasetType: DatasetType): ParsedFile {
  let matrix: string[][];
  try {
    matrix = parseCsvSync(buffer.toString("utf8"), {
      relax_column_count: true,
      skip_empty_lines: false,
      bom: true,
    }) as unknown as string[][];
  } catch {
    throw new FileParseError("PARSE_ERROR", "Could not read the CSV file");
  }
  if (matrix.length === 0) {
    throw new FileParseError("EMPTY_FILE", "The CSV file is empty");
  }
  const headers = matrix[0].map(cellToString);
  return normalizeRows(headers, matrix.slice(1), datasetType);
}

export function parseUploadFile(
  buffer: Buffer,
  filename: string,
  datasetType: DatasetType,
): ParsedFile {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".xlsx")) return parseXlsx(buffer, datasetType);
  if (lower.endsWith(".csv")) return parseCsv(buffer, datasetType);
  throw new FileParseError(
    "UNSUPPORTED_FILE_TYPE",
    "Only .xlsx and .csv files are supported",
  );
}
