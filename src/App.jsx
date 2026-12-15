import { BrowserRouter } from "react-router-dom";

import { AnimatedRoutes, OfflineBanner } from "./AppRoutes";

function App() {
    return (
        <BrowserRouter>
            <OfflineBanner />
            <AnimatedRoutes />
        </BrowserRouter>
    );
}

export default App;
