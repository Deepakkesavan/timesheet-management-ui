import React, { useState, forwardRef, useImperativeHandle } from "react";

const Grid = forwardRef(
  (
    {
      onCellClick,
      columns = [],
      data = [],
      isEditable = false,
      onCellChange,
      wrapperClass = "",
      tableWrapperClass = "",
      tableClass = "",
      theadClass = "",
      tbodyClass = "",
      onAddRow,
      onDeleteRow,
      totalCount = 0,
      pageSize = 10,
      currentPage = 1,
      pagination = false,
      onPageChange,
      onPageSizeChange,
      // 🔹 Expandable props
      expandable = false, // boolean or function
      renderExpandedContent = null,
    },
    ref
  ) => {
    const [editIdx, setEditIdx] = useState(-1);
    const [tempRow, setTempRow] = useState({});
    const [expandedRows, setExpandedRows] = useState({});

    useImperativeHandle(ref, () => ({
      addRow: () => onAddRow && onAddRow(),
      deleteRow: (index) => onDeleteRow && onDeleteRow(index),
      resetEdit: () => {
        setEditIdx(-1);
        setTempRow({});
      },
      collapseAll: () => setExpandedRows({}),
      expandAll: () => {
        const allExpanded = {};
        data.forEach((row, idx) => {
          if (typeof expandable === "function") {
            if (expandable(row, idx)) allExpanded[idx] = true;
          } else if (expandable === true) {
            allExpanded[idx] = true;
          }
        });
        setExpandedRows(allExpanded);
      },
    }));

    const startEdit = (idx) => {
      setEditIdx(idx);
      setTempRow({ ...data[idx] });
    };

    const cancelEdit = () => {
      setEditIdx(-1);
      setTempRow({});
    };

    const handleInputChange = (field, value) => {
      const newTempRow = { ...tempRow, [field]: value };
      setTempRow(newTempRow);
      onCellChange && onCellChange(field, value, editIdx, newTempRow);
    };

    const toggleExpand = (index) => {
      setExpandedRows((prev) => ({
        ...prev,
        [index]: !prev[index],
      }));
    };

    const totalPages = Math.ceil(totalCount / pageSize);
    const handlePageChange = (page) =>
      onPageChange &&
      page >= 1 &&
      page <= totalPages &&
      page !== currentPage &&
      onPageChange(page);

    const handlePageSizeChange = (e) =>
      onPageSizeChange && onPageSizeChange(Number(e.target.value));

    const renderCellContent = (col, row, rowIndex) => {
      const isEditing = isEditable && editIdx === rowIndex && col.editable;

      if (isEditing) {
        return (
          <input
            type={col.type || "text"}
            value={tempRow[col.field] || ""}
            onChange={(e) => handleInputChange(col.field, e.target.value)}
            className="input input-bordered input-sm w-full border border-[var(--border-subtle)] rounded-md p-1 bg-base-100 text-base-content"
          />
        );
      }

      if (col.renderCell) {
        const customRender = col.renderCell(row, rowIndex);
        if (customRender !== null) return customRender;
      }

      if (col.cellType === "select") {
        const options = col.getOptions
          ? col.getOptions(row)
          : col.options || [];
        const isDisabled = col.disabled ? col.disabled(row) : false;
        return (
          <div className="flex items-center gap-2">
            <select
              value={row[col.field] || ""}
              onChange={(e) => col.onChange(rowIndex, e.target.value, row)}
              disabled={isDisabled}
            className={`flex-1 w-full px-2 py-1 text-sm bg-base-100 border border-base-300 rounded 
              focus:outline-none focus:ring-2 focus:ring-blue-500 
              ${
                isDisabled ? "cursor-not-allowed bg-base-200" : "cursor-pointer"
              }
            `}
            >
              <option value="" className="bg-base-100">{col.placeholder || "Select..."}</option>
              {options.map((opt, i) => {
                const value = typeof opt === "object" ? opt.value : opt;
                const label = typeof opt === "object" ? opt.label : opt;
                return (
                  <option key={i} value={value} className="bg-base-100">
                    {label}
                  </option>
                );
              })}
            </select>
            {col.renderAccessory && col.renderAccessory(row, rowIndex)}
          </div>
        );
      }

      if (col.cellType === "input") {
        const value = col.getValue ? col.getValue(row) : row[col.field] || "";
        const isDisabled = col.disabled ? col.disabled(row) : false;
        const className = col.inputClassName
          ? col.inputClassName(row)
          : "w-full border border-[var(--border-subtle)] rounded-md p-1 bg-transparent text-base-content";
        return (
          <input
            type={col.type || "text"}
            min={col.min}
            step={col.step}
            value={value}
            onChange={(e) => col.onChange(row, e.target.value)}
            disabled={isDisabled}
            className={className}
          />
        );
      }

      return row[col.field] ?? "";
    };

    return (
      <div className={wrapperClass}>
        <div className={tableWrapperClass}>
          <table className={`min-w-full border-[var(--border-subtle)] ${tableClass}`}>
            <thead className={theadClass}>
              <tr>
                {expandable && (
                  <th className="w-10 text-center text-sm font-semibold text-base-content"></th>
                )}
                {columns.map((col, idx) => (
                  <th
                    key={col.field || idx}
                    className={`px-3 py-2 text-sm font-semibold text-base-content ${col.headerClass || ""
                      } ${col.sticky ? "sticky z-20 bg-base-200" : ""}`}
                    style={{
                      minWidth: col.minWidth,
                      left: col.stickyLeft,
                      ...(col.headerStyle || {}),
                    }}
                  >
                    {col.headerName}
                  </th>
                ))}
                {isEditable && (
                  <th className="text-center text-sm font-semibold">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className={tbodyClass}>
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={
                      columns.length +
                      (isEditable ? 1 : 0) +
                      (expandable ? 1 : 0)
                    }
                    className="text-center py-4 text-[var(--text-muted)]"
                  >
                    No records found.
                  </td>
                </tr>
              ) : (
                data.map((row, rowIndex) => {
                  // Determine if expand icon should show
                  const showExpandIcon =
                    typeof expandable === "function"
                      ? expandable(row, rowIndex)
                      : expandable === true;

                  return (
                    <React.Fragment key={row.rowId || rowIndex}>
                      <tr
                        className={`${row.rowClass || "hover:bg-base-200"} ${row.rowBgClass || ""
                          }`}
                      >
                        {expandable && (
                          <td
                            className="text-center"
                            onClick={() => toggleExpand(rowIndex)}
                          >
                            {showExpandIcon && (
                              <span className="text-lg select-none">
                                <i
                                  className={
                                    expandedRows[rowIndex]
                                      ? "ngce-down-dir text-base-content"
                                      : "ngce-right-dir text-base-content"
                                  }
                                ></i>
                              </span>
                            )}
                          </td>
                        )}

                        {columns.map((col) => {
                          const cellClass =
                            typeof col.cellClass === "function"
                              ? col.cellClass(row, rowIndex)
                              : col.cellClass || "";
                          const alignmentClass = col.cellAlign
                            ? `text-${col.cellAlign}`
                            : "";
                          const stickyClass = col.sticky
                            ? `sticky z-10 ${row.rowBgClass || "bg-base-100"}`
                            : "";
                          const isCellDisabled =
                            col.disabled && typeof col.disabled === "function"
                              ? col.disabled(row)
                              : false;

                          const clickableClass =
                            onCellClick && !isCellDisabled
                              ? "cursor-pointer"
                              : "cursor-default";

                          const combinedClasses = [
                            "px-3 py-2 text-sm",
                            cellClass,
                            alignmentClass,
                            stickyClass,
                            clickableClass,
                          ]
                            .filter(Boolean)
                            .join(" ");
                          return (
                            <td
                              key={col.field}
                              onClick={() =>
                                onCellClick && onCellClick(row, col)
                              }
                              className={combinedClasses}
                              style={{ left: col.stickyLeft }}
                            >
                              {renderCellContent(col, row, rowIndex)}
                            </td>
                          );
                        })}

                        {isEditable && (
                          <td className="px-3 py-2 text-center">
                            {editIdx === rowIndex ? (
                              <button
                                onClick={cancelEdit}
                                className="btn btn-xs bg-yellow-500 text-white rounded px-2 py-1 hover:bg-yellow-600"
                              >
                                Cancel
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() => startEdit(rowIndex)}
                                  className="btn btn-xs bg-blue-500 text-white rounded px-2 py-1 mr-2 hover:bg-blue-600"
                                >
                                  Edit
                                </button>
                                {onDeleteRow && (
                                  <button
                                    onClick={() => onDeleteRow(rowIndex)}
                                    className="btn btn-xs bg-red-500 text-white rounded px-2 py-1 hover:bg-red-600"
                                  >
                                    Delete
                                  </button>
                                )}
                              </>
                            )}
                          </td>
                        )}
                      </tr>

                      {/* 🔹 MODIFIED Expanded Row Content */}
                      {/* Ab yeh <td> me wrap hone ke bajaye direct render hoga */}
                      {expandable &&
                        expandedRows[rowIndex] &&
                        renderExpandedContent &&
                        renderExpandedContent(row, rowIndex)}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pagination && totalPages > 1 && (
          <div className="flex justify-between items-center mt-3">
            <div>
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="btn btn-xs mr-2"
              >
                Prev
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="btn btn-xs ml-2"
              >
                Next
              </button>
            </div>
            <div>
              <label htmlFor="pageSize">Rows: </label>
              <select
                id="pageSize"
                value={pageSize}
                onChange={handlePageSizeChange}
                className="input input-sm input-bordered"
              >
                {[5, 10, 25, 50].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {isEditable && onAddRow && (
          <div className="mt-4">
            <button
              onClick={onAddRow}
              className="btn btn-sm bg-gray-700 text-white rounded px-3 py-1 hover:bg-gray-800"
            >
              + Add Row
            </button>
          </div>
        )}
      </div>
    );
  }
);

export default Grid;
