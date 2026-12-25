import type { UploadReportResponse } from "../../types/api";
export default function ValidationReport({ report }: { report: UploadReportResponse }) {
  const issues = [...report.errors, ...report.warnings];
  return <section aria-labelledby="validation-heading"><h2 id="validation-heading">Validation report</h2><p>{report.rowsAccepted} accepted · {report.rowsRejected} rejected · {report.rowsTotal} total</p>{issues.length === 0 ? <p>No errors or warnings found.</p> : <div className="table-scroll"><table><thead><tr><th>Severity</th><th>Row</th><th>Column</th><th>Value</th><th>Message</th></tr></thead><tbody>{issues.map((issue, index) => <tr key={`${issue.row}-${issue.column}-${index}`}><td>{issue.severity}</td><td>{issue.row}</td><td>{issue.column}</td><td>{String(issue.value ?? "")}</td><td>{issue.message}</td></tr>)}</tbody></table></div>}</section>;
}
