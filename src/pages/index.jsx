import Layout from "./Layout.jsx";

import Home from "./Home";

import WowSuperAdmin_sync from "./WowSuperAdmin_sync";

import WowSuperAdmin_venues from "./WowSuperAdmin_venues";

import Cart from "./Cart";

import WowSuperAdmin_orders from "./WowSuperAdmin_orders";

import WowSuperAdmin_settings from "./WowSuperAdmin_settings";

import WowSuperAdmin_promocodes from "./WowSuperAdmin_promocodes";

import WowSuperAdmin_games from "./WowSuperAdmin_games";

import PaymentSuccess from "./PaymentSuccess";

import PaymentFailure from "./PaymentFailure";

import WowSuperAdmin_dashboard from "./WowSuperAdmin_dashboard";

import HomePage from "./HomePage";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Home: Home,
    
    WowSuperAdmin_sync: WowSuperAdmin_sync,
    
    WowSuperAdmin_venues: WowSuperAdmin_venues,
    
    Cart: Cart,
    
    WowSuperAdmin_orders: WowSuperAdmin_orders,
    
    WowSuperAdmin_settings: WowSuperAdmin_settings,
    
    WowSuperAdmin_promocodes: WowSuperAdmin_promocodes,
    
    WowSuperAdmin_games: WowSuperAdmin_games,
    
    PaymentSuccess: PaymentSuccess,
    
    PaymentFailure: PaymentFailure,
    
    WowSuperAdmin_dashboard: WowSuperAdmin_dashboard,
    
    HomePage: HomePage,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Home />} />
                
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/WowSuperAdmin_sync" element={<WowSuperAdmin_sync />} />
                
                <Route path="/WowSuperAdmin_venues" element={<WowSuperAdmin_venues />} />
                
                <Route path="/Cart" element={<Cart />} />
                
                <Route path="/WowSuperAdmin_orders" element={<WowSuperAdmin_orders />} />
                
                <Route path="/WowSuperAdmin_settings" element={<WowSuperAdmin_settings />} />
                
                <Route path="/WowSuperAdmin_promocodes" element={<WowSuperAdmin_promocodes />} />
                
                <Route path="/WowSuperAdmin_games" element={<WowSuperAdmin_games />} />
                
                <Route path="/PaymentSuccess" element={<PaymentSuccess />} />
                
                <Route path="/PaymentFailure" element={<PaymentFailure />} />
                
                <Route path="/WowSuperAdmin_dashboard" element={<WowSuperAdmin_dashboard />} />
                
                <Route path="/HomePage" element={<HomePage />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}