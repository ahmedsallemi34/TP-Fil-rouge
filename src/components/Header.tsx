import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Search, Sparkles } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/hooks/useRedux";
import { setSearchQuery } from "@/store/filterSlice";
import { searchPokemon, fetchPokemon } from "@/store/pokemonSlice";

export default function Header() {
  const dispatch = useAppDispatch();
  const { searchQuery } = useAppSelector((state) => state.filters);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const debouncedSearch = useCallback(
    (query: string) => {
      dispatch(setSearchQuery(query));
      if (query.trim()) {
        dispatch(searchPokemon({ query, type: "all" }));
      } else {
        dispatch(fetchPokemon({ offset: 0, limit: 20 }));
      }
    },
    [dispatch]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== searchQuery) {
        debouncedSearch(localSearch);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [localSearch, searchQuery, debouncedSearch]);

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="bg-blue-600 p-2 rounded-xl">
              <Sparkles size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">PokéExplorer</h1>
              <p className="text-xs text-gray-400">Discover & Compare Pokemon</p>
            </div>
          </motion.div>

          <div className="flex-1 w-full sm:max-w-md">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search Pokemon by name..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {localSearch && (
                <button
                  onClick={() => {
                    setLocalSearch("");
                    dispatch(setSearchQuery(""));
                    dispatch(fetchPokemon({ offset: 0, limit: 20 }));
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-gray-400">
            <span className="bg-gray-100 px-2 py-1 rounded-md">React + Redux</span>
            <span className="bg-gray-100 px-2 py-1 rounded-md">Express Proxy</span>
          </div>
        </div>
      </div>
    </header>
  );
}
