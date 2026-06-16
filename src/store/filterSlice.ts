import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface FilterState {
  searchQuery: string;
  selectedType: string;
  sortBy: "id" | "name" | "totalStats" | "base_experience";
  sortOrder: "asc" | "desc";
  viewMode: "grid" | "list";
}

const initialState: FilterState = {
  searchQuery: "",
  selectedType: "all",
  sortBy: "id",
  sortOrder: "asc",
  viewMode: "grid",
};

const filterSlice = createSlice({
  name: "filters",
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedType: (state, action: PayloadAction<string>) => {
      state.selectedType = action.payload;
    },
    setSortBy: (state, action: PayloadAction<"id" | "name" | "totalStats" | "base_experience">) => {
      state.sortBy = action.payload;
    },
    setSortOrder: (state, action: PayloadAction<"asc" | "desc">) => {
      state.sortOrder = action.payload;
    },
    setViewMode: (state, action: PayloadAction<"grid" | "list">) => {
      state.viewMode = action.payload;
    },
    resetFilters: (state) => {
      state.searchQuery = "";
      state.selectedType = "all";
      state.sortBy = "id";
      state.sortOrder = "asc";
    },
  },
});

export const {
  setSearchQuery,
  setSelectedType,
  setSortBy,
  setSortOrder,
  setViewMode,
  resetFilters,
} = filterSlice.actions;
export default filterSlice.reducer;
