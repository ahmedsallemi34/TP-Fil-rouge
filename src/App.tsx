import { Provider } from "react-redux";
import { store } from "./store";
import Header from "./components/Header";
import PokemonList from "./components/PokemonList";
import NotificationContainer from "./components/Notification";
import ExportPanel from "./components/ExportPanel";

function App() {
  return (
    <Provider store={store}>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main>
          <PokemonList />
        </main>
        <NotificationContainer />
        <ExportPanel />
      </div>
    </Provider>
  );
}

export default App;
