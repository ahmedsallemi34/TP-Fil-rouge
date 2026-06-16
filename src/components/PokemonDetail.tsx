import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, Swords, Shield, Zap, Star, Gauge, Ruler, Weight } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/hooks/useRedux";
import { clearSelectedPokemon } from "@/store/pokemonSlice";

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

const statIcons: Record<string, React.ReactNode> = {
  hp: <Heart size={16} />,
  attack: <Swords size={16} />,
  defense: <Shield size={16} />,
  "special-attack": <Zap size={16} />,
  "special-defense": <Star size={16} />,
  speed: <Gauge size={16} />,
};

const statColors: Record<string, string> = {
  hp: "bg-red-500",
  attack: "bg-orange-500",
  defense: "bg-yellow-500",
  "special-attack": "bg-blue-500",
  "special-defense": "bg-green-500",
  speed: "bg-purple-500",
};

export default function PokemonDetail() {
  const pokemon = useAppSelector((state) => state.pokemon.selectedPokemon);
  const dispatch = useAppDispatch();

  if (!pokemon) return null;

  const imageUrl =
    pokemon.sprites.other?.["official-artwork"]?.front_default || pokemon.sprites.front_default;
  const totalStats = pokemon.stats.reduce((sum, s) => sum + s.value, 0);
  const maxStat = Math.max(...pokemon.stats.map((s) => s.value));

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={() => dispatch(clearSelectedPokemon())}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        >
          <div className="relative bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
            <button
              onClick={() => dispatch(clearSelectedPokemon())}
              className="absolute top-4 right-4 p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
            >
              <X size={20} />
            </button>
            <span className="absolute top-4 left-4 text-gray-300 text-2xl font-mono font-bold">
              #{String(pokemon.id).padStart(3, "0")}
            </span>
            <img
              src={imageUrl}
              alt={pokemon.name}
              className="w-48 h-48 mx-auto object-contain drop-shadow-lg"
            />
          </div>

          <div className="p-6">
            <h2 className="text-2xl font-bold capitalize text-gray-800 text-center mb-2">
              {pokemon.name}
            </h2>
            <div className="flex justify-center gap-2 mb-6">
              {pokemon.types.map((type) => (
                <span
                  key={type}
                  className={`${typeColors[type] || "bg-gray-400"} text-white px-3 py-1 rounded-full capitalize text-sm font-medium`}
                >
                  {type}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center bg-gray-50 rounded-lg p-3">
                <Ruler size={18} className="mx-auto text-gray-400 mb-1" />
                <div className="text-sm font-bold text-gray-700">{pokemon.height / 10}m</div>
                <div className="text-xs text-gray-400">Height</div>
              </div>
              <div className="text-center bg-gray-50 rounded-lg p-3">
                <Weight size={18} className="mx-auto text-gray-400 mb-1" />
                <div className="text-sm font-bold text-gray-700">{pokemon.weight / 10}kg</div>
                <div className="text-xs text-gray-400">Weight</div>
              </div>
              <div className="text-center bg-gray-50 rounded-lg p-3">
                <Star size={18} className="mx-auto text-gray-400 mb-1" />
                <div className="text-sm font-bold text-gray-700">{pokemon.base_experience}</div>
                <div className="text-xs text-gray-400">Base XP</div>
              </div>
            </div>

            <h3 className="text-lg font-bold text-gray-800 mb-3">Base Stats</h3>
            <div className="space-y-3 mb-6">
              {pokemon.stats.map((stat) => (
                <div key={stat.name} className="flex items-center gap-3">
                  <div className="w-8 text-gray-400">{statIcons[stat.name]}</div>
                  <span className="w-24 text-xs text-gray-500 capitalize">
                    {stat.name.replace("-", " ")}
                  </span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(stat.value / maxStat) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.1 }}
                      className={`${statColors[stat.name] || "bg-gray-400"} h-full rounded-full`}
                    />
                  </div>
                  <span className="w-8 text-right text-sm font-bold text-gray-700">{stat.value}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
              <span className="text-sm text-gray-500">Total Base Stats</span>
              <span className="text-xl font-bold text-blue-600">{totalStats}</span>
            </div>

            {pokemon.abilities && pokemon.abilities.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-bold text-gray-800 mb-2">Abilities</h3>
                <div className="flex flex-wrap gap-2">
                  {pokemon.abilities.map((ability) => (
                    <span
                      key={ability.name}
                      className={`text-xs px-2 py-1 rounded-full capitalize ${
                        ability.is_hidden ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {ability.name.replace("-", " ")}
                      {ability.is_hidden && " (Hidden)"}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
