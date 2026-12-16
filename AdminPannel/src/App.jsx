
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Login from "./Components/Login/Login";
import ProtectedRoutes from "./Components/ProtectedRoutes/ProtectedRoutes";
import MainLayout from "./Layout/MainLayout/MainLayout";

import Dashboard from "./Pages/Dashboard/Dashboard";
import Category from "./Components/Category/Category";
import AllNews from "./Components/AllNews/AllNews";
import AddNewNews from "./Components/AddNewNews/AddNewNews";
import PublishNews from "./Components/PublishNews/PublishNews";
import DraftNews from "./Components/DraftNews/DraftNews";
import ScheduledNews from "./Components/ScheduledNews/ScheduledNews";
import FeaturedNews from "./Components/FeaturedNews/FeaturedNews";
import ArchivesdNews from "./Components/ArchivesdNews/ArchivesdNews";
import TrashNews from "./Components/TrashNews/TrashNews";
import BreakingNews from "./Components/BreakingNews/BreakingNews";
import MediaLibrary from "./Components/MediaLibrary/MediaLibrary";
import AuthorReports from "./Components/AuthorReports/AuthorReports";
import Commets from "./Components/Commets/Commets";
import YoutubeVideo from "./Components/YoutubeVideo/YoutubeVideo";
import AllAdvertisement from "./Components/AllAdvertisement/AllAdvertisement";
import AddAdvertisement from "./Components/AddAdvertisement/AddAdvertisement";
import SponseredContent from "./Components/SponseredContent/SponseredContent";
import AllProducts from "./Components/AllProducts/AllProducts";
import AddNewProducts from "./Components/AddNewProducts/AddNewProducts";
import ProductCategories from "./Components/ProductCategories/ProductCategories";
import ProductReviews from "./Components/ProductReviews/ProductReviews";
import Orders from "./Components/Orders/Orders";
import Enquiries from "./Components/Enquiries/Enquiries";
import PageManagement from "./Components/PageManagement/PageManagement";
import SEOSeeting from "./Components/SEOSeeting/SEOSeeting";
import Analysis from "./Pages/Analysis/Analysis";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>

        {/* Admin Login */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Protected Admin Routes */}
        <Route element={<ProtectedRoutes />}>
          <Route path="/" element={<MainLayout />}>

            {/* Dashboard */}
            <Route
              index
              element={<Dashboard />}
            />

            {/* Add more admin pages here */}
            <Route path="/news" element={<AllNews/>}/>
            <Route path="/news/add" element={<AddNewNews/>}/>
            <Route path="/news/published" element={<PublishNews/>}/>
            <Route path="/news/draft" element={<DraftNews/>}/>
            <Route path="/news/scheduled" element={<ScheduledNews/>}/>
            <Route path="/news/featured" element={<FeaturedNews/>}/>
            <Route path="/news/archived" element={<ArchivesdNews/>}/>
            <Route path="/news/trash" element={<TrashNews/>}/>


            <Route path="/categories" element={<Category/>}/>
            <Route path="/breaking-news" element={<BreakingNews/>}/>
            <Route path="/media-library" element={<MediaLibrary/>}/>
            <Route path="/authors-reporters" element={<AuthorReports/>}/>
            <Route path="/comments" element={<Commets/>}/>
            <Route path="/youtube-videos" element={<YoutubeVideo/>}/>

             {/*ADVERTISEMENT SECCTION   */}
            <Route path="/advertisements" element={<AllAdvertisement/>}/>
            <Route path="/advertisements/add" element={<AddAdvertisement/>}/>
            <Route path="/advertisements/sponsored" element={<SponseredContent/>}/>

            {/*PRODUCT mANAGEMENT   */} 
            <Route path="/products" element={<AllProducts/>}/>
            <Route path="/products/add" element={<AddNewProducts/>}/>
            <Route path="/products/categories" element={<ProductCategories/>}/>
            <Route path="/products/reviews" element={<ProductReviews/>}/>
            <Route path="/products/orders" element={<Orders/>}/>
            <Route path="/products/enquiries" element={<Enquiries/>}/>


            <Route path="/pages" element={<PageManagement/>}/>
            <Route path="/seo-settings" element={<SEOSeeting/>}/>

            <Route path="/analytics" element={<Analysis/>}/>


          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
};

export default App;
