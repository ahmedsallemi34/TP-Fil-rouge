import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X, FileJson, Trophy, BarChart3, WifiOff } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/hooks/useRedux";
import { setExportData, setExportLoading, addNotification } from "@/store/uiSlice";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function ExportPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const dispatch = useAppDispatch();
  const { exportData, exportLoading } = useAppSelector((state) => state.ui);
  const { selectedType, sortBy } = useAppSelector((state) => state.filters);
  const { items } = useAppSelector((state) => state.pokemon);

  const generateClientExport = () => {
    let filtered = [...items];

    if (selectedType !== "all") {
      filtered = filtered.filter((p) => p.types.includes(selectedType));
    }

    filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "totalStats": {
          const totalA = a.stats.reduce((s, st) => s + st.value, 0);
          const totalB = b.stats.reduce((s, st) => s + st.value, 0);
          comparison = totalA - totalB;
          break;
        }
        case "base_experience":
          comparison = a.base_experience - b.base_experience;
          break;
        default:
          comparison = a.id - b.id;
      }
      return comparison;
    });

    const topResults = filtered.slice(0, 10).map((p) => ({
      id: p.id,
      name: p.name,
      types: p.types,
      totalStats: p.stats.reduce((s, st) => s + st.value, 0),
      height: p.height,
      weight: p.weight,
      base_experience: p.base_experience,
      stats: p.stats,
    }));

    const typeCounts: Record<string, number> = {};
    topResults.forEach((p) => {
      p.types.forEach((t) => {
        typeCounts[t] = (typeCounts[t] || 0) + 1;
      });
    });
    const mostCommonType =
      Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "none";

    return {
      exportDate: new Date().toISOString(),
      totalItems: filtered.length,
      filters: {
        type: selectedType,
        sortBy,
        limit: 10,
      },
      topResults,
      summary: {
        averageTotalStats: topResults.length
          ? Math.round(topResults.reduce((s, p) => s + p.totalStats, 0) / topResults.length)
          : 0,
        mostCommonType,
        strongestPokemon: topResults[0] || null,
      },
      source: "client-side",
    };
  };

  const handleExport = async () => {
    dispatch(setExportLoading(true));
    try {
      // Try backend first
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);

      const params = new URLSearchParams();
      params.append("limit", "10");
      if (selectedType !== "all") params.append("type", selectedType);
      params.append("sortBy", sortBy);

      let data;
      try {
        const response = await fetch(`${API_BASE_URL}/export?${params.toString()}`, {
          signal: controller.signal,
        });
        clearTimeout(timeout);
        if (response.ok) {
          data = await response.json();
        } else {
          throw new Error("Backend export failed");
        }
      } catch {
        // Fallback to client-side generation
        data = generateClientExport();
      }

      dispatch(setExportData(data));
      dispatch(addNotification({ message: "Export generated successfully!", type: "success" }));
    } catch (error: any) {
      dispatch(addNotification({ message: error.message || "Export failed", type: "error" }));
    } finally {
      dispatch(setExportLoading(false));
    }
  };

  const downloadJson = () => {
    if (!exportData) return;
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pokemon-export-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    dispatch(addNotification({ message: "JSON downloaded!", type: "success" }));
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-40 flex items-center gap-2"
      >
        <Download size={20} />
        <span className="font-medium">Export</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-md w-full shadow-2xl"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Download size={20} className="text-blue-600" />
                  Export Data
                </h2>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6">
                <p className="text-gray-600 text-sm mb-4">
                  Generate a structured JSON export of the top Pokemon based on your current filters.
                  This endpoint is designed for Python automation scripts.
                </p>

                <div className="bg-blue-50 rounded-lg p-3 mb-4">
                  <div className="text-xs text-blue-600 font-mono mb-1">Current Filters:</div>
                  <div className="text-sm text-blue-800">
                    Type: <span className="font-semibold capitalize">{selectedType}</span> | Sort:{" "}
                    <span className="font-semibold capitalize">{sortBy.replace("-", " ")}</span>
                  </div>
                </div>

                <button
                  onClick={handleExport}
                  disabled={exportLoading}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {exportLoading ? (
                    <motion.div
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                  ) : (
                    <>
                      <FileJson size={18} />
                      Generate Export
                    </>
                  )}
                </button>

                {exportData && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-4 space-y-3"
                  >
                    {exportData.source === "client-side" && (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center gap-2">
                        <WifiOff size={16} className="text-amber-600" />
                        <span className="text-xs text-amber-700">
                          Backend proxy unavailable. Export generated from current page data.
                        </span>
                      </div>
                    )}

                    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <BarChart3 size={16} className="text-gray-400" />
                        <span className="text-gray-600">Total Items:</span>
                        <span className="font-bold text-gray-800">{exportData.totalItems}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Trophy size={16} className="text-yellow-500" />
                        <span className="text-gray-600">Top Pokemon:</span>
                        <span className="font-bold text-gray-800 capitalize">
                          {exportData.summary?.strongestPokemon?.name || "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <BarChart3 size={16} className="text-gray-400" />
                        <span className="text-gray-600">Avg Total Stats:</span>
                        <span className="font-bold text-gray-800">
                          {exportData.summary?.averageTotalStats || 0}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={downloadJson}
                      className="w-full bg-green-600 text-white py-2.5 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <Download size={18} />
                      Download JSON
                    </button>

                    <div className="bg-gray-900 rounded-lg p-3 overflow-x-auto">
                      <pre className="text-xs text-green-400 font-mono">
                        {JSON.stringify(exportData, null, 2).substring(0, 500)}...
                      </pre>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
