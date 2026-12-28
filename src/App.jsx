
import { useState } from "react";
import { validateCIN } from "./utils/cinValidator";
import { validateLLPIN } from "./utils/llpinValidator";
import "./App.css";

function App() {
  const [input, setInput] = useState("");
  const [results, setResults] = useState([]);
  const [analysed, setAnalysed] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  // Analyse CIN and LLPIN identifiers
  const analyseIdentifiers = () => {
    const entries = input
      .split(/\r?\n/)
      .map(item => item.trim().toUpperCase())
      .filter(Boolean);

    if (entries.length === 0) {
      setResults([]);
      setAnalysed(false);
      return;
    }

    // Count duplicate identifiers
    const counts = {};

    entries.forEach(value => {
      counts[value] = (counts[value] || 0) + 1;
    });

    // Analyse unique identifiers
    const uniqueEntries = [...new Set(entries)];

    const output = uniqueEntries.map(value => {
      let result;

      if (value.length === 21 || /^[LU]/.test(value)) {
        result = validateCIN(value);
      } else if (/^[A-Z]{3}-?\d{4}$/.test(value)) {
        result = validateLLPIN(value);
      } else {
        result = {
          number: value,
          type: "Unknown",
          valid: false,
          status: "Invalid format",
          errors: [
            "Unrecognised identifier. Enter a CIN or LLPIN format."
          ],
          warnings: []
        };
      }

      
const details = result.details || {};

return {
  ...result,

  // Keep the property names expected by the UI
  number: result.number || result.identifier || value,

  status:
    result.status ||
    (result.valid ? "Valid format" : "Invalid format"),

  listingStatus:
    result.listingStatus || details.listingStatus || "Not encoded",

  stateCode:
    result.stateCode || value.slice(6, 8),

  state:
    result.state || details.state || "Unknown",

  incorporationYear:
    result.incorporationYear || details.incorporationYear || "Not encoded",

  companyType:
    result.companyType || details.companyType || "Unknown",

  industryCode:
    result.industryCode || details.industryCode || "Not encoded",

  registrationNumber:
    result.registrationNumber || details.registrationNumber || "Not encoded",

  occurrences: counts[value],
  duplicate: counts[value] > 1
};

    });

    setResults(output);
    setAnalysed(true);
    setSearchTerm("");
    setFilterType("all");
  };

  // Summary statistics
  const validCount = results.filter(item => item.valid).length;

  const invalidCount = results.filter(item => !item.valid).length;

  const duplicateCount = results.filter(
    item => item.duplicate
  ).length;

  const totalEntries = input
    .split(/\r?\n/)
    .filter(item => item.trim()).length;

  
// Search and filtering
const filteredResults = results.filter(item => {
  const identifier = String(
    item.number ?? item.identifier ?? item.input ?? ""
  );

  const matchesSearch = identifier
    .toLowerCase()
    .includes(searchTerm.toLowerCase().trim());

  const matchesFilter =
    filterType === "all" ||
    (filterType === "valid" && item.valid) ||
    (filterType === "invalid" && !item.valid) ||
    (filterType === "cin" && item.type === "CIN") ||
    (filterType === "llpin" && item.type === "LLPIN");

  return matchesSearch && matchesFilter;
});


  // Clear all
  const clearAll = () => {
    setInput("");
    setResults([]);
    setAnalysed(false);
    setSearchTerm("");
    setFilterType("all");
  };

  // Load sample identifiers
  const loadSample = () => {
    setInput(
      "L17110MH1973PLC019786\nU72900TN2020PTC123456\nAAA-1234\nABC123\nL17110MH1973PLC019786"
    );

    setResults([]);
    setAnalysed(false);
    setSearchTerm("");
    setFilterType("all");
  };

  // Export results as CSV
  const downloadCSV = () => {
    if (results.length === 0) return;

    const headers = [
      "Identification Number",
      "Entity Type",
      "Status",
      "Listing Status",
      "State",
      "Incorporation Year",
      "Company Type",
      "Industry Code",
      "Registration Number",
      "Occurrences",
      "Duplicate",
      "Errors",
      "Warnings"
    ];

    const rows = results.map(item => [
      item.number,
      item.type,
      item.status,
      item.listingStatus || "Not encoded",
      item.state || "Not encoded",
      item.incorporationYear || "Not encoded",
      item.companyType || item.entityType || "Not encoded",
      item.industryCode || "Not encoded",
      item.registrationNumber || "Not encoded",
      item.occurrences || 1,
      item.duplicate ? "Yes" : "No",
      (item.errors || []).join("; "),
      (item.warnings || []).join("; ")
    ]);

    const escapeCSV = value =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [
      headers,
      ...rows
    ]
      .map(row => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "FileSure_CIN_Analysis.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };
  
const copyIdentifier = async (value) => {
  try {
    await navigator.clipboard.writeText(value);
    alert("Identifier copied successfully!");
  } catch (error) {
    console.error("Copy failed:", error);
    alert("Unable to copy. Please copy the identifier manually.");
  }
};


  return (
    <div className="app">

      {/* Navigation */}
      <header className="navbar">

        <div className="brand">
          <div className="brand-icon">F</div>

          <div>
            <h2>FileSure</h2>
            <span>Corporate Intelligence</span>
          </div>
        </div>

        <div className="nav-label">
          CIN & LLPIN CHECKER
        </div>

      </header>

      <main className="main-content">

        {/* Hero */}
        <section className="hero">

          <span className="eyebrow">
            CORPORATE IDENTIFICATION TOOL
          </span>

          <h1>
            Decode company identities.
            <br />
            <span>With confidence.</span>
          </h1>

          <p>
            Understand Indian Corporate Identity Numbers and LLP
            Identification Numbers in seconds. Analyse multiple
            identifiers in one place.
          </p>

        </section>

        {/* Input section */}
        <section className="input-card">

          <div className="section-heading">

            <div>
              <h2>Enter identification numbers</h2>
              <p>Paste one CIN or LLPIN per line.</p>
            </div>

            <span className="format-label">
              BULK ANALYSIS
            </span>

          </div>

          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={
              "Example:\nL17110MH1973PLC019786\nAAA-1234\n\nEnter more identifiers here..."
            }
            rows={7}
            aria-label="Enter CIN and LLPIN identifiers"
          />

<div className="format-guide">
  <div className="format-guide-title">
    <span>ⓘ</span> Accepted identification formats
  </div>

  <div className="format-guide-items">
    <div className="format-guide-item">
      <strong>CIN</strong>
      <code>L17110MH1973PLC019786</code>
      <span>21-character identifier</span>
    </div>

    <div className="format-guide-item">
      <strong>LLPIN</strong>
      <code>AAA-1234</code>
      <span>7-character identifier (hyphen is a separator)</span>
    </div>
  </div>

  <p>Enter one identification number per line. Duplicate entries are automatically detected.</p>
</div>


          <div className="input-footer">

            <span>
              {totalEntries} identifiers entered
            </span>

            <button
              className="clear-button"
              onClick={clearAll}
              type="button"
            >
              Clear all
            </button>

          </div>

          <div className="action-row">

            <button
              className="sample-button"
              onClick={loadSample}
              type="button"
            >
              Load sample
            </button>

            <button
              className="analyse-button"
              onClick={analyseIdentifiers}
              disabled={!input.trim()}
              type="button"
            >
              Analyse identifiers →
            </button>

          </div>

        </section>

        {/* Results */}
        {analysed && (

          <section className="results-section">

            <div className="results-heading">

              <div>
                <span className="eyebrow">
                  ANALYSIS REPORT
                </span>

                <h2>Your results</h2>

                <span>
                  {totalEntries} submitted · {results.length} unique entries
                </span>
              </div>

              <button
                className="export-button"
                onClick={downloadCSV}
                type="button"
              >
                ↓ Export CSV
              </button>

            </div>

            {/* Statistics */}
            <div className="stats-grid">

              <div className="stat-card">
                <span>Total unique entries</span>
                <strong>{results.length}</strong>
              </div>

              <div className="stat-card">
                <span>Valid formats</span>
                <strong className="success-text">
                  {validCount}
                </strong>
              </div>

              <div className="stat-card">
                <span>Invalid formats</span>
                <strong className="error-text">
                  {invalidCount}
                </strong>
              </div>

            </div>

            {/* Duplicate summary */}
            {duplicateCount > 0 && (

              <div className="warning-details">
                <strong>Duplicate identifiers detected</strong>

                <p>
                  {duplicateCount} identifier(s) appear more than once.
                  Their occurrence counts are shown below.
                </p>
              </div>

            )}

            {/* Search and filter */}
            <div className="filter-panel">

              <input
                type="text"
                placeholder="Search identification number..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="search-input"
                aria-label="Search identifiers"
              />

              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
                className="filter-select"
                aria-label="Filter results"
              >
                <option value="all">All identifiers</option>
                <option value="valid">Valid formats</option>
                <option value="invalid">Invalid formats</option>
                <option value="cin">CIN only</option>
                <option value="llpin">LLPIN only</option>
              </select>

              <span className="filter-count">
                {filteredResults.length} results found
              </span>

            </div>

            {/* Results table */}
            <div className="table-wrapper">

              <table>

                <thead>
                  <tr>
                    <th>IDENTIFICATION NUMBER</th>
                    <th>ENTITY TYPE</th>
                    <th>STATUS</th>
                    <th>LISTING</th>
                    <th>STATE</th>
                    <th>YEAR</th>
                    <th>COMPANY TYPE</th>
                    <th>DUPLICATES</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredResults.map((item, index) => (

                    <tr key={`${item.number}-${index}`}>

                      <td className="number-cell">
                        {item.number}
                      </td>

                      <td>{item.type}</td>

                      <td>
                        <span
                          className={`status ${
                            item.valid ? "valid" : "invalid"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>
                        {item.listingStatus || "Not encoded"}
                      </td>

                      <td>
                        {item.state || "Not encoded"}
                      </td>

                      <td>
                        {item.incorporationYear || "Not encoded"}
                      </td>

                      <td>
                        {item.companyType ||
                          item.entityType ||
                          "Not encoded"}
                      </td>

                      <td>
                        {item.duplicate ? (
                          <span className="status invalid">
                            Repeated {item.occurrences} times
                          </span>
                        ) : (
                          <span className="status valid">
                            Unique
                          </span>
                        )}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

              {filteredResults.length === 0 && (
                <div className="empty-results">
                  <h3>No matching identifiers found</h3>
                  <p>Try changing your search or filter.</p>
                </div>
              )}

            </div>

            {/* Detailed analysis */}
            <div className="details-list">

              <h2>Detailed analysis</h2>

              {filteredResults.map((item, index) => (

                <div
                  className="detail-card"
                  key={`${item.number}-detail-${index}`}
                >

                  
<div className="detail-heading">
  <h3>{item.number}</h3>

  <div className="detail-actions">
    <button
      className="copy-button"
      onClick={() => copyIdentifier(item.number)}
      type="button"
      title="Copy identifier"
    >
      <span>▢</span> Copy
    </button>

    <span className={`status ${item.valid ? "valid" : "invalid"}`}>
      {item.status}
    </span>
  </div>
</div>


                  {/* CIN information */}
                  {item.valid && item.type === "CIN" && (

                    <div className="decoded-info">

                      <p>
                        <strong>Industry code:</strong>{" "}
                        {item.industryCode}
                      </p>

                      <p>
                        <strong>State code:</strong>{" "}
                        {item.stateCode}
                      </p>

                      <p>
                        <strong>Registration number:</strong>{" "}
                        {item.registrationNumber}
                      </p>

                      <p>
                        <strong>Listing status:</strong>{" "}
                        {item.listingStatus}
                      </p>

                      <p>
                        <strong>Incorporation year:</strong>{" "}
                        {item.incorporationYear}
                      </p>

                      <p>
                        <strong>Company classification:</strong>{" "}
                        {item.companyType}
                      </p>

                    </div>
                    
                  )
                  }

<div className="cin-decoder">
  <h4>CIN Structure Breakdown</h4>
  <p className="decoder-subtitle">
    Each segment represents a different company identifier attribute.
  </p>

  <div className="cin-segments">
    {[
      {
        value: String(item.number || item.identifier || "").slice(0, 1),
        label: "Listing status",
        description: "L / U",
        color: "segment-blue",
      },
      {
        value: String(item.number || item.identifier || "").slice(1, 6),
        label: "Industry code",
        description: "5 digits",
        color: "segment-green",
      },
      {
        value: String(item.number || item.identifier || "").slice(6, 8),
        label: "State code",
        description: "2 letters",
        color: "segment-orange",
      },
      {
        value: String(item.number || item.identifier || "").slice(8, 12),
        label: "Incorporation year",
        description: "4 digits",
        color: "segment-purple",
      },
      {
        value: String(item.number || item.identifier || "").slice(12, 15),
        label: "Company type",
        description: "3 letters",
        color: "segment-red",
      },
      {
        value: String(item.number || item.identifier || "").slice(15, 21),
        label: "Registration number",
        description: "6 digits",
        color: "segment-slate",
      },
    ].map((segment, index) => (
      <div className="cin-segment" key={index}>
        <div className={`segment-value ${segment.color}`}>
          {segment.value || "—"}
        </div>
        <strong>{segment.label}</strong>
        <span>{segment.description}</span>
      </div>
    ))}
  </div>
</div>


                  {/* LLPIN information */}
                  {item.valid && item.type === "LLPIN" && (

                    <div className="decoded-info">

                      <p>
                        <strong>Entity type:</strong>{" "}
                        Limited Liability Partnership
                      </p>

                      <p>
                        <strong>Format:</strong> Valid LLPIN structure
                      </p>

                      <p>
                        <strong>Additional information:</strong>{" "}
                        {item.details}
                      </p>

                    </div>

                  )}

                  {/* Errors */}
                  {item.errors?.length > 0 && (

                    <div className="error-details">

                      <strong>What needs correction?</strong>

                      {item.errors.map((error, i) => (
                        <p key={i}>• {error}</p>
                      ))}

                    </div>

                  )}

                  {/* Warnings */}
                  {item.warnings?.length > 0 && (

                    <div className="warning-details">

                      <strong>Additional information</strong>

                      {item.warnings.map((warning, i) => (
                        <p key={i}>• {warning}</p>
                      ))}

                    </div>

                  )}

                  {/* Duplicate details */}
                  {item.duplicate && (

                    <div className="warning-details">

                      <strong>Duplicate detected</strong>

                      <p>
                        This identifier appeared {item.occurrences} times
                        in the submitted input.
                      </p>

                    </div>

                  )}

                </div>

              ))}

            </div>

            <p className="disclaimer">
              This tool validates identifier structure and decodes
              available CIN information. A valid format does not
              confirm registration, company existence or active
              status with the Ministry of Corporate Affairs.
            </p>

          </section>

        )}

      </main>

      {/* Footer */}
      <footer>

        <span>
          © 2026 FileSure CIN Checker
        </span>

        <span>
          Corporate identification, simplified.
        </span>

      </footer>

    </div>
  );
}

export default App;
