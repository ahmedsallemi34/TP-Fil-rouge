import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface Notification {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface UIState {
  sidebarOpen: boolean;
  notifications: Notification[];
  exportData: any | null;
  exportLoading: boolean;
}

const initialState: UIState = {
  sidebarOpen: false,
  notifications: [],
  exportData: null,
  exportLoading: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    addNotification: (state, action: PayloadAction<Omit<Notification, "id">>) => {
      state.notifications.push({
        ...action.payload,
        id: Date.now().toString(),
      });
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter((n) => n.id !== action.payload);
    },
    setExportData: (state, action: PayloadAction<any>) => {
      state.exportData = action.payload;
    },
    setExportLoading: (state, action: PayloadAction<boolean>) => {
      state.exportLoading = action.payload;
    },
  },
});

export const { toggleSidebar, addNotification, removeNotification, setExportData, setExportLoading } =
  uiSlice.actions;
export default uiSlice.reducer;
