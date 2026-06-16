import { motion } from "framer-motion";
import { Heart, Swords, Shield, Zap, Gauge, Star } from "lucide-react";
import type { Pokemon } from "@/store/pokemonSlice";

interface PokemonCardProps {
  pokemon: Pokemon;
  index: number;
  onClick: () => void;
  viewMode: "grid" | "list";
}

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
  hp: <Heart size={14} />,
  attack: <Swords size={14} />,
  defense: <Shield size={14} />,
  "special-attack": <Zap size={14} />,
  "special-defense": <Star size={14} />,
  speed: <Gauge size={14} />,
};

export default function PokemonCard({ pokemon, index, onClick, viewMode }: PokemonCardProps) {
  const totalStats = pokemon.stats.reduce((sum, s) => sum + s.value, 0);
  const imageUrl =
    pokemon.sprites.other?.["official-artwork"]?.front_default || pokemon.sprites.front_default;

  if (viewMode === "list") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.03 }}
        onClick={onClick}
        className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer p-4 flex items-center gap-4 border border-gray-100"
      >
        <img
          src={imageUrl}
          alt={pokemon.name}
          className="w-20 h-20 object-contain"
          loading="lazy"
        />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-gray-400 text-sm font-mono">#{String(pokemon.id).padStart(3, "0")}</span>
            <h3 className="text-lg font-bold capitalize text-gray-800">{pokemon.name}</h3>
          </div>
          <div className="flex gap-2">
            {pokemon.types.map((type) => (
              <span
                key={type}
                className={`${typeColors[type] || "bg-gray-400"} text-white text-xs px-2 py-0.5 rounded-full capitalize`}
              >
                {type}
              </span>
            ))}
          </div>
        </div>
        <div className="flex gap-4 text-sm">
          {pokemon.stats.slice(0, 3).map((stat) => (
            <div key={stat.name} className="flex items-center gap-1 text-gray-600">
              {statIcons[stat.name]}
              <span className="font-semibold">{stat.value}</span>
            </div>
          ))}
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-400">Total</div>
          <div className="text-lg font-bold text-blue-600">{totalStats}</div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.03 }}
      onClick={onClick}
      className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all cursor-pointer overflow-hidden border border-gray-100 group"
    >
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 relative">
        <span className="absolute top-2 right-2 text-gray-300 text-sm font-mono font-bold">
          #{String(pokemon.id).padStart(3, "0")}
        </span>
        <img
          src={imageUrl}
          alt={pokemon.name}
          className="w-32 h-32 mx-auto object-contain group-hover:scale-110 transition-transform"
          loading="lazy"
        />
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold capitalize text-gray-800 mb-2">{pokemon.name}</h3>
        <div className="flex gap-2 mb-3">
          {pokemon.types.map((type) => (
            <span
              key={type}
              className={`${typeColors[type] || "bg-gray-400"} text-white text-xs px-2 py-1 rounded-full capitalize`}
            >
              {type}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          {pokemon.stats.slice(0, 3).map((stat) => (
            <div key={stat.name} className="text-center">
              <div className="text-gray-400 mb-0.5">{stat.name.replace("special-", "Sp.")}</div>
              <div className="font-bold text-gray-700">{stat.value}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-2 border-t border-gray-100 flex justify-between items-center">
          <span className="text-xs text-gray-400">Total Stats</span>
          <span className="text-sm font-bold text-blue-600">{totalStats}</span>
        </div>
      </div>
    </motion.div>
  );
}
