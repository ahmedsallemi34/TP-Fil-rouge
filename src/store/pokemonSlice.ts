import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";

export interface Pokemon {
  id: number;
  name: string;
  types: string[];
  sprites: {
    front_default: string;
    other: {
      "official-artwork": {
        front_default: string;
      };
    };
  };
  stats: { name: string; value: number }[];
  height: number;
  weight: number;
  base_experience: number;
  abilities?: { name: string; is_hidden: boolean }[];
  moves?: string[];
}

interface PokemonState {
  items: Pokemon[];
  selectedPokemon: Pokemon | null;
  loading: boolean;
  error: string | null;
  count: number;
  offset: number;
  limit: number;
  useDirectApi: boolean;
}

const initialState: PokemonState = {
  items: [],
  selectedPokemon: null,
  loading: false,
  error: null,
  count: 0,
  offset: 0,
  limit: 20,
  useDirectApi: false,
};

const PROXY_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const DIRECT_URL = "https://pokeapi.co/api/v2";

// Helper to normalize PokeAPI raw data to our Pokemon interface
function normalizePokemon(data: any): Pokemon {
  return {
    id: data.id,
    name: data.name,
    types: data.types.map((t: any) => t.type.name),
    sprites: {
      front_default: data.sprites?.front_default || "",
      other: {
        "official-artwork": {
          front_default:
            data.sprites?.other?.["official-artwork"]?.front_default ||
            data.sprites?.front_default ||
            "",
        },
      },
    },
    stats: data.stats.map((s: any) => ({
      name: s.stat.name,
      value: s.base_stat,
    })),
    height: data.height,
    weight: data.weight,
    base_experience: data.base_experience || 0,
    abilities:
      data.abilities?.map((a: any) => ({
        name: a.ability.name,
        is_hidden: a.is_hidden,
      })) || [],
    moves: data.moves?.slice(0, 10).map((m: any) => m.move.name) || [],
  };
}

// Try proxy first, fallback to direct API
async function fetchWithFallback(
  proxyPath: string,
  directPath: string,
  directFetcher?: () => Promise<any>
): Promise<any> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${PROXY_URL}${proxyPath}`, { signal: controller.signal });
    clearTimeout(timeout);
    if (res.ok) return await res.json();
  } catch {
    // Proxy unavailable, fallback to direct
  }

  if (directFetcher) {
    return await directFetcher();
  }

  const res = await fetch(`${DIRECT_URL}${directPath}`);
  if (!res.ok) throw new Error("Failed to fetch from API");
  return await res.json();
}

export const fetchPokemon = createAsyncThunk(
  "pokemon/fetchPokemon",
  async ({ offset, limit }: { offset: number; limit: number }, { rejectWithValue }) => {
    try {
      const data = await fetchWithFallback(
        `/pokemon?offset=${offset}&limit=${limit}`,
        `/pokemon?offset=${offset}&limit=${limit}`,
        async () => {
          const res = await fetch(`${DIRECT_URL}/pokemon?offset=${offset}&limit=${limit}`);
          const list = await res.json();
          const details = await Promise.all(
            list.results.map(async (p: any) => {
              try {
                const d = await fetch(p.url);
                return normalizePokemon(await d.json());
              } catch {
                return null;
              }
            })
          );
          return {
            count: list.count,
            next: list.next,
            previous: list.previous,
            results: details.filter(Boolean),
          };
        }
      );
      return data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Network error");
    }
  }
);

export const searchPokemon = createAsyncThunk(
  "pokemon/searchPokemon",
  async ({ query, type }: { query: string; type: string }, { rejectWithValue }) => {
    try {
      // Search via direct API since proxy search is complex
      const allRes = await fetch(`${DIRECT_URL}/pokemon?limit=1302`);
      const allData = await allRes.json();

      let filtered = allData.results.filter((p: any) =>
        p.name.toLowerCase().includes(query.toLowerCase())
      );

      // Limit to 50 for performance
      filtered = filtered.slice(0, 50);

      const details = await Promise.all(
        filtered.map(async (p: any) => {
          try {
            const d = await fetch(p.url);
            const pokemon = normalizePokemon(await d.json());
            if (type && type !== "all" && !pokemon.types.includes(type)) {
              return null;
            }
            return pokemon;
          } catch {
            return null;
          }
        })
      );

      const valid = details.filter(Boolean);
      return { count: valid.length, results: valid };
    } catch (error: any) {
      return rejectWithValue(error.message || "Search failed");
    }
  }
);

export const fetchPokemonById = createAsyncThunk(
  "pokemon/fetchPokemonById",
  async (identifier: string | number, { rejectWithValue }) => {
    try {
      const data = await fetchWithFallback(
        `/pokemon/${identifier}`,
        `/pokemon/${identifier}`,
        async () => {
          const res = await fetch(`${DIRECT_URL}/pokemon/${identifier}`);
          if (!res.ok) throw new Error("Pokemon not found");
          return normalizePokemon(await res.json());
        }
      );
      return data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Network error");
    }
  }
);

export const fetchTypes = createAsyncThunk(
  "pokemon/fetchTypes",
  async () => {
    try {
      const data = await fetchWithFallback("/types", "/type", async () => {
        const res = await fetch(`${DIRECT_URL}/type`);
        const d = await res.json();
        return { types: d.results.map((t: any) => t.name) };
      });
      return data;
    } catch (error: any) {
      // Fallback to hardcoded types
      return {
        types: [
          "normal", "fire", "water", "electric", "grass", "ice", "fighting", "poison",
          "ground", "flying", "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel", "fairy",
        ],
      };
    }
  }
);

const pokemonSlice = createSlice({
  name: "pokemon",
  initialState,
  reducers: {
    setOffset: (state, action: PayloadAction<number>) => {
      state.offset = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.limit = action.payload;
    },
    clearSelectedPokemon: (state) => {
      state.selectedPokemon = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPokemon.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPokemon.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.results;
        state.count = action.payload.count;
      })
      .addCase(fetchPokemon.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(searchPokemon.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchPokemon.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.results;
        state.count = action.payload.count;
      })
      .addCase(searchPokemon.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchPokemonById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPokemonById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedPokemon = action.payload;
      })
      .addCase(fetchPokemonById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setOffset, setLimit, clearSelectedPokemon, clearError } = pokemonSlice.actions;
export default pokemonSlice.reducer;
