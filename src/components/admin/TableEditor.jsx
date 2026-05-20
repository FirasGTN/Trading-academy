import { Plus, Trash2 } from "lucide-react";
import { LANGUAGES } from "../../utils/blockTemplates";
import {
  addTableColumn,
  addTableRow,
  normalizeTableRows,
  removeTableRow,
} from "../../utils/courseHelpers";

const TableEditor = ({ block, onChange, currentLang }) => {
  const headers = block.headers?.[currentLang] || [];
  const rows = normalizeTableRows(block.rows?.[currentLang]);

  const handleHeaderChange = (colIndex, value) => {
    const newHeaders = [...headers];
    newHeaders[colIndex] = value;
    onChange({
      ...block,
      headers: {
        ...block.headers,
        [currentLang]: newHeaders,
      },
    });
  };

  const handleCellChange = (rowIndex, colIndex, value) => {
    const newRows = rows.map((row, idx) => {
      if (idx !== rowIndex) return row;
      return row.map((cell, cIdx) => (cIdx === colIndex ? value : cell));
    });
    onChange({
      ...block,
      rows: {
        ...block.rows,
        [currentLang]: newRows,
      },
    });
  };

  const handleAddColumn = () => {
    const colName = `Column ${headers.length + 1}`;
    const newBlock = addTableColumn(block, currentLang, colName);
    onChange(newBlock);
  };

  const handleAddRow = () => {
    const newBlock = addTableRow(block, currentLang);
    onChange(newBlock);
  };

  const handleDeleteRow = (rowIndex) => {
    const newBlock = removeTableRow(block, currentLang, rowIndex);
    onChange(newBlock);
  };

  return (
    <div className="space-y-4">
      {/* Headers */}
      <div>
        <label className="mb-2 block text-sm text-brand-muted">
          Table Headers
        </label>
        <div className="flex gap-2">
          {headers.map((header, colIndex) => (
            <div key={colIndex} className="flex-1">
              <input
                type="text"
                value={header}
                onChange={(e) => handleHeaderChange(colIndex, e.target.value)}
                placeholder={`Header ${colIndex + 1}`}
                className="w-full rounded-lg border border-brand-border bg-slate-950/50 px-3 py-2 text-sm outline-none focus:border-brand-softEmerald"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={handleAddColumn}
            className="rounded-lg border border-brand-border p-2 hover:bg-white/10"
            title="Add Column"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Rows */}
      <div>
        <label className="mb-2 block text-sm text-brand-muted">
          Table Rows
        </label>
        <div className="space-y-2">
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-2">
              {row.map((cell, colIndex) => (
                <input
                  key={colIndex}
                  type="text"
                  value={cell}
                  onChange={(e) =>
                    handleCellChange(rowIndex, colIndex, e.target.value)
                  }
                  placeholder={`Row ${rowIndex + 1}, Col ${colIndex + 1}`}
                  className="flex-1 rounded-lg border border-brand-border bg-slate-950/50 px-3 py-2 text-sm outline-none focus:border-brand-softEmerald"
                />
              ))}
              <button
                type="button"
                onClick={() => handleDeleteRow(rowIndex)}
                className="rounded-lg border border-brand-border p-2 hover:bg-rose-500/20"
                title="Delete Row"
              >
                <Trash2 className="h-4 w-4 text-rose-400" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={handleAddRow}
          className="mt-2 flex items-center gap-2 rounded-lg border border-dashed border-brand-border px-3 py-2 text-sm text-brand-muted transition hover:border-brand-softEmerald hover:text-brand-softEmerald"
        >
          <Plus className="h-4 w-4" />
          Add Row
        </button>
      </div>

      {/* Language Tabs Preview */}
      <div className="mt-4 border-t border-brand-border pt-4">
        <label className="mb-2 block text-sm text-brand-muted">
          Preview All Languages
        </label>
        <div className="grid gap-4 md:grid-cols-3">
          {LANGUAGES.map((lang) => {
            const langHeaders = block.headers?.[lang.code] || [];
            const langRows = normalizeTableRows(block.rows?.[lang.code]);
            return (
              <div
                key={lang.code}
                className="rounded-lg border border-brand-border p-3"
              >
                <p className="mb-2 text-xs font-medium text-brand-gold">
                  {lang.label}
                </p>
                {langHeaders.length > 0 ? (
                  <table className="w-full text-xs">
                    <thead>
                      <tr>
                        {langHeaders.map((h, i) => (
                          <th
                            key={i}
                            className="border border-brand-border bg-white/5 px-2 py-1"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {langRows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className="border border-brand-border px-2 py-1"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-xs text-brand-muted">No data</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TableEditor;
