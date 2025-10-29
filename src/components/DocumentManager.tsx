"use client";

import { useEffect, useState } from "react";
import { uploadDoc, listDocs, deleteDoc } from "@/lib/api";
import {
  MdDelete,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
} from "react-icons/md";

// ✅ Define the shape of a document
interface DocumentItem {
  id: number;
  filename: string;
}

export default function DocumentManager() {
  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [open, setOpen] = useState<boolean>(false);

  /** 🔁 Refresh list of documents */
  async function refreshDocs(): Promise<void> {
    try {
      const result = await listDocs();
      if (Array.isArray(result)) {
        // ensure result has expected shape
        const validDocs = result.filter(
          (doc): doc is DocumentItem =>
            typeof doc.id === "number" && typeof doc.filename === "string"
        );
        setDocs(validDocs);
      } else {
        setDocs([]);
      }
    } catch (error) {
      console.error("Error listing documents:", error);
      setDocs([]);
    }
  }

  /** ⬆️ Upload a new document */
  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadDoc(file);
      await refreshDocs();
    } catch (error) {
      console.error("Error uploading document:", error);
    } finally {
      // reset input
      e.target.value = "";
    }
  }

  /** 🗑️ Delete a document */
  async function handleDelete(id: number): Promise<void> {
    try {
      await deleteDoc(id);
      await refreshDocs();
    } catch (error) {
      console.error("Error deleting document:", error);
    }
  }

  useEffect(() => {
    refreshDocs();
  }, []);

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-2xl">
      {/* Header with toggle */}
      <div
        className="flex justify-between items-center cursor-pointer hover:bg-white/5 rounded-2xl p-2 -m-2 transition-all duration-200"
        onClick={() => setOpen((prev) => !prev)}
      >
        <div className="flex flex-col gap-y-3">
          <h2 className="text-xl font-bold text-white bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
            📄 Manage Documents ({docs.length})
          </h2>

          {/* Hidden file input */}
          <input
            id="file-upload"
            type="file"
            onChange={handleUpload}
            className="hidden"
          />

          {/* Styled label as button */}
          <label
            htmlFor="file-upload"
            className="inline-block cursor-pointer w-fit bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-2xl font-semibold shadow-lg hover:shadow-blue-500/25 transition-all duration-300"
          >
            Upload File
          </label>
        </div>

        <div className="text-white/60 hover:text-white transition-colors duration-200">
          {open ? (
            <MdKeyboardArrowUp className="text-3xl" />
          ) : (
            <MdKeyboardArrowDown className="text-3xl" />
          )}
        </div>
      </div>

      {/* Accordion content */}
      <div
        className={`transition-all duration-300 overflow-hidden ${
          open ? "max-h-[400px] mt-6" : "max-h-0"
        }`}
      >
        <div className="border-t border-white/20 pt-4">
          {docs.length > 0 ? (
            <ul className="space-y-3 max-h-[250px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
              {docs.map((doc) => (
                <li
                  key={doc.id}
                  className="flex justify-between items-center bg-white/10 backdrop-blur-sm border border-white/20 p-4 rounded-2xl hover:bg-white/15 transition-all duration-200 group shadow-lg"
                >
                  <span className="text-white font-medium">{doc.filename}</span>
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="text-white/60 hover:text-red-400 text-2xl p-2 rounded-xl hover:bg-red-500/20 transition-all duration-200 opacity-70 group-hover:opacity-100"
                    aria-label="Delete document"
                  >
                    <MdDelete />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-white/60 text-center py-4">
              No documents uploaded yet.
            </p>
          )}
        </div>
      </div>

      <style jsx>{`
        .scrollbar-thin {
          scrollbar-width: thin;
        }

        .scrollbar-thumb-white\/20::-webkit-scrollbar-thumb {
          background-color: rgba(255, 255, 255, 0.2);
          border-radius: 9999px;
        }

        .scrollbar-track-transparent::-webkit-scrollbar-track {
          background-color: transparent;
        }

        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }
      `}</style>
    </div>
  );
}
