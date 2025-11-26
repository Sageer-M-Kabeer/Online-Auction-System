import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import ForgotPassword from './pages/ForgotPassword';
import NotFound from './pages/NotFound';
import Verification from './pages/Verification';
import PostAuction from './pages/PostAuction';
import About from './pages/About';
import Help from './pages/Help';
import Profile from './pages/Profile';
import ChangePassword from './pages/ChangePassword';
import SavedItems from './pages/SavedItems';
import ItemView from './pages/ItemView';
import CategoryView from './pages/CategoryView';
import SellerProfile from './pages/SellerProfile';
import EmailVerification from './pages/EmailVerification';
import AddReview from './pages/AddReview';
import SellerGate from './pages/SellerGate';

function App() {
  return (
    <Router>
      <div className="bg-[#f4f4f44f] min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/register" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-seller" element={<Verification />} />
          <Route path="/post-auction" element={<PostAuction />} />
          <Route path="/about" element={<About />} />
          <Route path="/help" element={<Help />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route path="/category/:id" element={<CategoryView />} />
          <Route path="/item/:id" element={<ItemView />} />
          <Route path="/saved-items" element={<SavedItems />} />
          <Route path="/seller/:id" element={<SellerProfile />} />
          <Route path="/verify-email" element={<EmailVerification />} />
          <Route path="/add-review" element={<AddReview />} />
          <Route path="/seller-gate" element={<SellerGate />} />

          {/* 404 Catch-all Route - MUST BE LAST */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;