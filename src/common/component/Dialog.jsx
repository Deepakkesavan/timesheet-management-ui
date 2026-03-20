import React from "react";
import PropTypes from "prop-types";
function Dialog({
  id,
  isOpen,
  onClose,
  width = "w-[500px]",
  height = "h-[80vh]",
  showHeader = false,
  headerContent = null,
  showFooter = false,
  footerContent = null,
  children,
  showCloseButton = true,
}) {
  return (
    <>
      <input
        type="checkbox"
        id={id}
        className="modal-toggle"
        checked={isOpen}
        onChange={() => onClose(false)}
      />

      <div className="modal" id={id} role="dialog">
        <div
          className={`modal-box ${width} ${height} relative p-0 flex flex-col`}
        >
          {showHeader && (
            <div className="sticky top-0 bg-base-100 z-10 flex justify-between items-center border-b border-base-300 pl-4 pt-4">
              <div>{headerContent}</div>
              {showCloseButton && (
                <button
                  onClick={() => onClose(false)}
                  className="btn btn-sm btn-square btn-ghost absolute right-3 top-3"
                >
                  <i className="ngce-cancel-1"></i>
                </button>
              )}
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4">{children}</div>

          {showFooter && (
            <div className="sticky bottom-0 bg-base-100 z-10 border-t border-base-300 p-4 flex justify-end gap-3">
              {footerContent}
            </div>
          )}
        </div>
        <label
          className="modal-backdrop"
          htmlFor={id}
          onClick={() => onClose(false)}
        ></label>
      </div>
    </>
  );
}

Dialog.propTypes = {
  id: PropTypes.string,
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  width: PropTypes.string,
  height: PropTypes.string,
  showHeader: PropTypes.bool,
  headerContent: PropTypes.node,
  showFooter: PropTypes.bool,
  footerContent: PropTypes.node,
  children: PropTypes.node,
  showCloseButton: PropTypes.bool,
};

export default Dialog;
