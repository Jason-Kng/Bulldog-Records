import SellerAccountPage from "./pages/seller/SellerAccountPage";
import SellerListingsPage from "./pages/seller/SellerListingsPage";
import SellerOrdersPage from "./pages/seller/SellerOrdersPage";
import SellerFinancialPage from "./pages/seller/SellerFinancialPage.jsx";
import SellerReturnsPage from "./pages/seller/SellerReturnsPage.jsx";
import ListingPage from "./pages/seller/ListingPage";
import AddListingPage from "./pages/seller/AddListingPage.jsx";
import EditListingPage from "./pages/seller/EditListingPage";
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import { Route, Routes } from "react-router-dom";
import Browse from "./pages/buyer/Browse.jsx";
import ListingDetails from "./pages/buyer/ListingDetails.jsx";
import NavBar from "./components/NavBar.jsx";
import Search from "./pages/buyer/SearchPage.jsx";
import CartPage from "./pages/buyer/CartPage.jsx";
import CheckoutPage from "./pages/buyer/CheckoutPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";
import AdminSellerApprovals from "./pages/admin/AdminSellerApproval";
import AdminDashboard from "./pages/admin/AdminDashboard";
import OrderSummary from "./pages/buyer/OrderSummary.jsx";
import OrderHistory from "./pages/buyer/OrderHistory.jsx";
import NotFound from "./pages/NotFound.jsx";
import ApproveListings from "./pages/admin/listingApproval";
import OrderPage from "./pages/seller/OrderPage.jsx";
import ManageUsersPage from "./pages/admin/manageUsers.jsx";
import ManageListingsPage from "./pages/admin/manageListings.jsx";
import AdminListingPage from "./pages/admin/AdminListingPage.jsx";
import AdminOrderPage from "./pages/admin/AdminOrderPage.jsx";
import AdminOrdersPage from "./pages/admin/manageOrders.jsx";
import OrderDetails from "./pages/buyer/OrderDetails.jsx";
// import ReturnOrder from "./pages/buyer/ReturnOrder.jsx";
import RefundForm from "./pages/buyer/RefundForm.jsx";

function App() {
  const [auth, setAuth] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem("accessToken") || "",
  );

  useEffect(() => {
    const checkAuth = () => {
      const savedToken = localStorage.getItem("accessToken");
      if (!savedToken) {
        setToken("");
        setAuth(false);
        return;
      }

      try {
        const decoded = jwtDecode(savedToken);

        if (decoded.exp * 1000 > Date.now()) {
          setToken(savedToken);
          setAuth(true);
        } else {
          localStorage.removeItem("accessToken");
          setToken("");
          setAuth(false);
        }
      } catch {
        localStorage.removeItem("accessToken");
        setToken("");
        setAuth(false);
      }
    };

    const timer = setTimeout(checkAuth, 0);

    return () => clearTimeout(timer);
  }, []);

  if (auth === null) {
    return null;
  }

  return (
    <>
      <NavBar />

      <Routes>
        <Route path="*" element={<NotFound />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={<Login setAuth={setAuth} setToken={setToken} />}
        />
        <Route path="/browse" element={<ProtectedRoute isAuth={auth} Component={Browse} allowedUsers={["buyer", "seller", "admin"]} />} />
        <Route path="/search" element={<ProtectedRoute isAuth={auth} Component={Search} allowedUsers={["buyer", "seller", "admin"]} />} />
        <Route path="/cart" element={<ProtectedRoute isAuth={auth} Component={CartPage} allowedUsers={["buyer"]} />} />
        <Route path="/checkout" element={<ProtectedRoute isAuth={auth} Component={CheckoutPage} allowedUsers={["buyer"]} />} />
        <Route path="/order-summary" element={<ProtectedRoute isAuth={auth} Component={OrderSummary} allowedUsers={["buyer"]} />} />
        <Route path="/order-history" element={<ProtectedRoute isAuth={auth} Component={OrderHistory} allowedUsers={["buyer"]} />} />
        <Route path="/order-details/:id" element={<ProtectedRoute isAuth={auth} Component={OrderDetails} allowedUsers={["buyer"]} />} />
        <Route path="/return/:id" element={<ProtectedRoute isAuth={auth} Component={RefundForm} allowedUsers={["buyer"]} />} />
        <Route path="/listingDetails/:id" element={<ProtectedRoute isAuth={auth} Component={ListingDetails} allowedUsers={["buyer", "seller", "admin"]} />} />
        <Route path="/seller" element={<ProtectedRoute isAuth={auth} Component={SellerAccountPage} allowedUsers={["seller"]} />} />
        <Route path="/seller/listings" element={<ProtectedRoute isAuth={auth} Component={SellerListingsPage} allowedUsers={["seller"]} />} />
        <Route path="/seller/orders" element={<ProtectedRoute isAuth={auth} Component={SellerOrdersPage} allowedUsers={["seller"]} />} />
        <Route path="/seller/financial" element={<ProtectedRoute isAuth={auth} Component={SellerFinancialPage} allowedUsers={["seller"]} />} />
        <Route path="/seller/returns" element={<ProtectedRoute isAuth={auth} Component={SellerReturnsPage} allowedUsers={["seller"]} />} />
        <Route path="/seller/listings/add" element={<ProtectedRoute isAuth={auth}  Component={AddListingPage} allowedUsers={["seller"]} />} />
        <Route path="/seller/listings/:id" element={<ProtectedRoute isAuth={auth}  Component={ListingPage} allowedUsers={["seller"]} />} />
        <Route path="/seller/orders/:id" element={< ProtectedRoute isAuth={auth}  Component={OrderPage} allowedUsers={["seller"]} />} />
        <Route path="/seller/listings/:id/edit" element={<ProtectedRoute isAuth={auth}  Component={EditListingPage} allowedUsers={["seller"]} />} />

        {/* Admin routes */}
        <Route path="/admin" element={<ProtectedRoute isAuth={auth} Component={AdminDashboard} allowedUsers={["admin"]} />} />
        <Route
          path="/admin/sellers"
          element={<ProtectedRoute isAuth={auth} allowedUsers={["admin"]}><AdminSellerApprovals token={token} /></ProtectedRoute>}
        />
        <Route
          path="/admin/listings"
          element={<ProtectedRoute isAuth={auth} allowedUsers={["admin"]}><ApproveListings token={token} /></ProtectedRoute>}
        />
         <Route
          path="/admin/users"
          element={<ProtectedRoute isAuth={auth} allowedUsers={["admin"]}><ManageUsersPage token={token} /></ProtectedRoute>}
        />
        <Route
          path="/admin/manage-listings"
          element={<ProtectedRoute isAuth={auth} allowedUsers={["admin"]}><ManageListingsPage token={token} /></ProtectedRoute>}
        />
        <Route
          path="/admin/manage-listings/:id"
          element={<ProtectedRoute isAuth={auth} allowedUsers={["admin"]}><AdminListingPage token={token} /></ProtectedRoute>}
        />
        <Route
          path="/admin/orders"
          element={<ProtectedRoute isAuth={auth} allowedUsers={["admin"]}><AdminOrdersPage token={token} /></ProtectedRoute>}
        />
        <Route
          path="/admin/orders/:id"
          element={<ProtectedRoute isAuth={auth} allowedUsers={["admin"]}><AdminOrderPage token={token} /></ProtectedRoute>}
        />
      </Routes>
    </>
  );
}

export default App;
