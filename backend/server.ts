import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import axios from "axios";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 5000;
const PUBLIC_API_URL = process.env.PUBLIC_API_URL || "https://pokeapi.co/api/v2";

// CORS - Only allow frontend origin
const allowedOrigins = process.env.FRONTEND_URL
  ? [process.env.FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"]
  : ["http://localhost:5173", "http://localhost:3000"];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// Rate Limiting - 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    error: "Too many requests from this IP, please try again later.",
    retryAfter: "15 minutes",
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Stricter rate limit for export endpoint
const exportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: {
    error: "Export limit reached. Maximum 10 exports per hour.",
    retryAfter: "1 hour",
  },
});

app.use(express.json());

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Get Pokemon list with pagination
app.get("/api/pokemon", async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const offset = parseInt(req.query.offset as string) || 0;

    const response = await axios.get(`${PUBLIC_API_URL}/pokemon`, {
      params: { limit, offset },
      timeout: 10000,
    });

    // Fetch details for each pokemon to get types and stats
    const pokemonDetails = await Promise.all(
      response.data.results.map(async (pokemon: { name: string; url: string }) => {
        try {
          const detailRes = await axios.get(pokemon.url, { timeout: 5000 });
          return {
            id: detailRes.data.id,
            name: detailRes.data.name,
            types: detailRes.data.types.map((t: { type: { name: string } }) => t.type.name),
            sprites: {
              front_default: detailRes.data.sprites.front_default,
              other: {
                "official-artwork": {
                  front_default: detailRes.data.sprites.other?.["official-artwork"]?.front_default,
                },
              },
            },
            stats: detailRes.data.stats.map((s: { stat: { name: string }; base_stat: number }) => ({
              name: s.stat.name,
              value: s.base_stat,
            })),
            height: detailRes.data.height,
            weight: detailRes.data.weight,
            base_experience: detailRes.data.base_experience,
          };
        } catch {
          return null;
        }
      })
    );

    const validPokemon = pokemonDetails.filter((p) => p !== null);

    res.json({
      count: response.data.count,
      next: response.data.next,
      previous: response.data.previous,
      results: validPokemon,
    });
  } catch (error) {
    next(error);
  }
});

// Get Pokemon by ID or name
app.get("/api/pokemon/:identifier", async (req, res, next) => {
  try {
    const { identifier } = req.params;
    const response = await axios.get(`${PUBLIC_API_URL}/pokemon/${identifier}`, {
      timeout: 10000,
    });

    const pokemon = {
      id: response.data.id,
      name: response.data.name,
      types: response.data.types.map((t: { type: { name: string } }) => t.type.name),
      sprites: {
        front_default: response.data.sprites.front_default,
        other: {
          "official-artwork": {
            front_default: response.data.sprites.other?.["official-artwork"]?.front_default,
          },
        },
      },
      stats: response.data.stats.map((s: { stat: { name: string }; base_stat: number }) => ({
        name: s.stat.name,
        value: s.base_stat,
      })),
      height: response.data.height,
      weight: response.data.weight,
      base_experience: response.data.base_experience,
      abilities: response.data.abilities.map((a: { ability: { name: string }; is_hidden: boolean }) => ({
        name: a.ability.name,
        is_hidden: a.is_hidden,
      })),
      moves: response.data.moves.slice(0, 10).map((m: { move: { name: string } }) => m.move.name),
    };

    res.json(pokemon);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      res.status(404).json({ error: "Pokemon not found", code: 404 });
    } else {
      next(error);
    }
  }
});

// Search Pokemon by name (partial match)
app.get("/api/search", async (req, res, next) => {
  try {
    const query = (req.query.q as string)?.toLowerCase() || "";
    const type = (req.query.type as string)?.toLowerCase() || "";

    if (!query && !type) {
      res.status(400).json({ error: "Please provide a search query or type filter", code: 400 });
      return;
    }

    // Get all pokemon names (limited to first 1302 for performance)
    const allPokemonRes = await axios.get(`${PUBLIC_API_URL}/pokemon?limit=1302`, {
      timeout: 15000,
    });

    let filtered = allPokemonRes.data.results;

    if (query) {
      filtered = filtered.filter((p: { name: string }) => p.name.includes(query));
    }

    // Limit to 50 results for performance
    const limited = filtered.slice(0, 50);

    const pokemonDetails = await Promise.all(
      limited.map(async (pokemon: { name: string; url: string }) => {
        try {
          const detailRes = await axios.get(pokemon.url, { timeout: 5000 });
          const types = detailRes.data.types.map((t: { type: { name: string } }) => t.type.name);

          if (type && !types.includes(type)) {
            return null;
          }

          return {
            id: detailRes.data.id,
            name: detailRes.data.name,
            types,
            sprites: {
              front_default: detailRes.data.sprites.front_default,
              other: {
                "official-artwork": {
                  front_default: detailRes.data.sprites.other?.["official-artwork"]?.front_default,
                },
              },
            },
            stats: detailRes.data.stats.map((s: { stat: { name: string }; base_stat: number }) => ({
              name: s.stat.name,
              value: s.base_stat,
            })),
            height: detailRes.data.height,
            weight: detailRes.data.weight,
            base_experience: detailRes.data.base_experience,
          };
        } catch {
          return null;
        }
      })
    );

    const validPokemon = pokemonDetails.filter((p) => p !== null);

    res.json({
      count: validPokemon.length,
      results: validPokemon,
    });
  } catch (error) {
    next(error);
  }
});

// Get all Pokemon types
app.get("/api/types", async (_req, res, next) => {
  try {
    const response = await axios.get(`${PUBLIC_API_URL}/type`, { timeout: 10000 });
    const types = response.data.results.map((t: { name: string }) => t.name);
    res.json({ types });
  } catch (error) {
    next(error);
  }
});

// Export endpoint - returns structured summary for Python automation
app.get("/api/export", exportLimiter, async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
    const type = (req.query.type as string)?.toLowerCase() || "";
    const sortBy = (req.query.sortBy as string) || "id";

    const allPokemonRes = await axios.get(`${PUBLIC_API_URL}/pokemon?limit=200`, {
      timeout: 15000,
    });

    const pokemonDetails = await Promise.all(
      allPokemonRes.data.results.slice(0, 200).map(async (pokemon: { name: string; url: string }) => {
        try {
          const detailRes = await axios.get(pokemon.url, { timeout: 5000 });
          const types = detailRes.data.types.map((t: { type: { name: string } }) => t.type.name);

          if (type && !types.includes(type)) {
            return null;
          }

          const totalStats = detailRes.data.stats.reduce(
            (sum: number, s: { base_stat: number }) => sum + s.base_stat,
            0
          );

          return {
            id: detailRes.data.id,
            name: detailRes.data.name,
            types,
            totalStats,
            height: detailRes.data.height,
            weight: detailRes.data.weight,
            base_experience: detailRes.data.base_experience,
            stats: detailRes.data.stats.map((s: { stat: { name: string }; base_stat: number }) => ({
              name: s.stat.name,
              value: s.base_stat,
            })),
          };
        } catch {
          return null;
        }
      })
    );

    let validPokemon = pokemonDetails.filter((p) => p !== null);

    // Sort
    validPokemon.sort((a: any, b: any) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "totalStats") return b.totalStats - a.totalStats;
      if (sortBy === "base_experience") return b.base_experience - a.base_experience;
      return a.id - b.id;
    });

    const topResults = validPokemon.slice(0, limit);

    const exportData = {
      exportDate: new Date().toISOString(),
      totalItems: validPokemon.length,
      filters: {
        type: type || "all",
        sortBy,
        limit,
      },
      topResults,
      summary: {
        averageTotalStats: Math.round(
          topResults.reduce((sum: number, p: any) => sum + p.totalStats, 0) / topResults.length
        ),
        mostCommonType: getMostCommonType(topResults),
        strongestPokemon: topResults[0] || null,
      },
    };

    res.json(exportData);
  } catch (error) {
    next(error);
  }
});

function getMostCommonType(pokemonList: any[]): string {
  if (pokemonList.length === 0) return "none";
  const typeCounts: Record<string, number> = {};
  pokemonList.forEach((p) => {
    p.types.forEach((t: string) => {
      typeCounts[t] = (typeCounts[t] || 0) + 1;
    });
  });
  return Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "none";
}

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found", code: 404 });
});

// Global error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Error:", err.message);

  if (err.message === "Not allowed by CORS") {
    res.status(403).json({ error: "CORS error: Origin not allowed", code: 403 });
    return;
  }

  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
    code: err.status || 500,
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`🚀 API Proxy server running on http://localhost:${PORT}`);
  console.log(`📡 Proxying to: ${PUBLIC_API_URL}`);
  console.log(`🔒 CORS enabled for: ${allowedOrigins.join(", ")}`);
});
