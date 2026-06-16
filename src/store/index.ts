import { configureStore } from "@reduxjs/toolkit";
import pokemonReducer from "./pokemonSlice";
import filterReducer from "./filterSlice";
import uiReducer from "./uiSlice";

export const store = configureStore({
  reducer: {
    pokemon: pokemonReducer,
    filters: filterReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["pokemon/fetchPokemon/fulfilled", "pokemon/searchPokemon/fulfilled"],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
