import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { SlidersHorizontal, X, Grid3X3, List, ArrowUpDown } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/hooks/useRedux";
import {
  setSelectedType,
  setSortBy,
  setSortOrder,
  setViewMode,
  resetFilters,
} from "@/store/filterSlice";
import { fetchTypes } from "@/store/pokemonSlice";

const typeColors: Record<string, string> = {
  normal: "bg-gray-400",
  fire: "bg-orange-500",
  water: "bg-blue-500",
  electric: "bg-yellow-400",
  grass: "bg-green-500",
  ice: "bg-cyan-300",
  fighting: "bg-red-700",
  poison: "bg-purple-500",
  ground: "bg-amber-600",
  flying: "bg-sky-400",
  psychic: "bg-pink-500",
  bug: "bg-lime-500",
  rock: "bg-stone-500",
  ghost: "bg-indigo-600",
  dragon: "bg-violet-600",
  dark: "bg-stone-700",
  steel: "bg-slate-400",
  fairy: "bg-rose-300",
};

export default function Filters() {
  const dispatch = useAppDispatch();
  const { selectedType, sortBy, sortOrder, viewMode } = useAppSelector((state) => state.filters);

  const [availableTypes, setAvailableTypes] = useState<string[]>([]);
  const [typesLoadingState, setTypesLoadingState] = useState(false);

  useEffect(() => {
    const loadTypes = async () => {
      setTypesLoadingState(true);
      try {
        const result = await dispatch(fetchTypes()).unwrap();
        setAvailableTypes(result.types);
      } catch {
        setAvailableTypes([
          "normal", "fire", "water", "electric", "grass", "ice", "fighting", "poison",
          "ground", "flying", "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel", "fairy",
        ]);
      }
      setTypesLoadingState(false);
    };
    loadTypes();
  }, [dispatch]);

  const hasActiveFilters = selectedType !== "all" || sortBy !== "id";

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={18} className="text-gray-500" />
          <h2 className="font-semibold text-gray-700">Filters & Sort</h2>
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={() => dispatch(resetFilters())}
              className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1 px-2 py-1 rounded-md hover:bg-red-50 transition-colors"
            >
              <X size={14} />
              Reset
            </button>
          )}
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => dispatch(setViewMode("grid"))}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "grid" ? "bg-white shadow-sm text-blue-600" : "text-gray-400"
              }`}
            >
              <Grid3X3 size={16} />
            </button>
            <button
              onClick={() => dispatch(setViewMode("list"))}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "list" ? "bg-white shadow-sm text-blue-600" : "text-gray-400"
              }`}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="text-xs text-gray-500 mb-1.5 block">Type Filter</label>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => dispatch(setSelectedType("all"))}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                selectedType === "all"
                  ? "bg-gray-800 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              All
            </button>
            {typesLoadingState ? (
              <div className="text-xs text-gray-400 py-1.5">Loading types...</div>
            ) : (
              availableTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => dispatch(setSelectedType(type))}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all ${
                    selectedType === type
                      ? `${typeColors[type] || "bg-gray-400"} text-white`
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {type}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="flex gap-2 items-end">
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) =>
                dispatch(setSortBy(e.target.value as "id" | "name" | "totalStats" | "base_experience"))
              }
              className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="id">ID</option>
              <option value="name">Name</option>
              <option value="totalStats">Total Stats</option>
              <option value="base_experience">Base XP</option>
            </select>
          </div>
          <button
            onClick={() => dispatch(setSortOrder(sortOrder === "asc" ? "desc" : "asc"))}
            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 hover:bg-gray-100 transition-colors"
            title={`Sort ${sortOrder === "asc" ? "Descending" : "Ascending"}`}
          >
            <ArrowUpDown
              size={16}
              className={`transition-transform ${sortOrder === "desc" ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
