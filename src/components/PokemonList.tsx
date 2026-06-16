import { useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SearchX } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/hooks/useRedux";
import { fetchPokemon } from "@/store/pokemonSlice";
import PokemonCard from "./PokemonCard";
import LoadingSpinner from "./LoadingSpinner";
import PokemonDetail from "./PokemonDetail";
import Filters from "./Filters";
import Pagination from "./Pagination";
import { fetchPokemonById } from "@/store/pokemonSlice";

export default function PokemonList() {
  const dispatch = useAppDispatch();
  const { items, loading, error, selectedPokemon, offset, limit } = useAppSelector(
    (state) => state.pokemon
  );
  const { selectedType, sortBy, sortOrder, viewMode, searchQuery } = useAppSelector(
    (state) => state.filters
  );

  useEffect(() => {
    if (!searchQuery) {
      dispatch(fetchPokemon({ offset, limit }));
    }
  }, [dispatch, offset, limit, searchQuery]);

  const filteredAndSortedPokemon = useMemo(() => {
    let result = [...items];

    // Filter by type
    if (selectedType !== "all") {
      result = result.filter((p) => p.types.includes(selectedType));
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "totalStats":
          comparison =
            a.stats.reduce((sum, s) => sum + s.value, 0) -
            b.stats.reduce((sum, s) => sum + s.value, 0);
          break;
        case "base_experience":
          comparison = a.base_experience - b.base_experience;
          break;
        default:
          comparison = a.id - b.id;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

    return result;
  }, [items, selectedType, sortBy, sortOrder]);

  const handlePokemonClick = (id: number) => {
    dispatch(fetchPokemonById(id));
  };

  if (loading && items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Filters />
        <LoadingSpinner />
      </div>
    );
  }

  if (error && items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Filters />
        <div className="text-center py-20">
          <SearchX size={48} className="mx-auto text-red-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Error loading Pokemon</h3>
          <p className="text-gray-500">{error}</p>
          <button
            onClick={() => dispatch(fetchPokemon({ offset: 0, limit: 20 }))}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Filters />

      {loading && items.length > 0 && (
        <div className="mb-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2"
          >
            <motion.div
              className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            Updating results...
          </motion.div>
        </div>
      )}

      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Showing{" "}
          <span className="font-semibold text-gray-700">{filteredAndSortedPokemon.length}</span>{" "}
          Pokemon
          {searchQuery && (
            <span>
              {" "}
              for "<span className="font-semibold">{searchQuery}</span>"
            </span>
          )}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {filteredAndSortedPokemon.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-20"
          >
            <SearchX size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No Pokemon found</h3>
            <p className="text-gray-500">Try adjusting your filters or search query</p>
          </motion.div>
        ) : viewMode === "grid" ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
          >
            {filteredAndSortedPokemon.map((pokemon, index) => (
              <PokemonCard
                key={pokemon.id}
                pokemon={pokemon}
                index={index}
                onClick={() => handlePokemonClick(pokemon.id)}
                viewMode={viewMode}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-3"
          >
            {filteredAndSortedPokemon.map((pokemon, index) => (
              <PokemonCard
                key={pokemon.id}
                pokemon={pokemon}
                index={index}
                onClick={() => handlePokemonClick(pokemon.id)}
                viewMode={viewMode}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {!searchQuery && <Pagination />}

      <AnimatePresence>{selectedPokemon && <PokemonDetail />}</AnimatePresence>
    </div>
  );
}
