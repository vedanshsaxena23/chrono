import ReactDOM from "react-dom/client";
import App from "./App";
import "./main.css";
// import { UserProvider } from "./context/userContext";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <App />
);
// ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
//     <UserProvider>
//         <>Welcome</>
//     </UserProvider>
// );
