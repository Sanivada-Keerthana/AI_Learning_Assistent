import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import Splash from "../pages/Splash/Splash";
import Login from "../pages/Login/Login";
import Register from "../pages/Register/Register";
import Dashboard from "../pages/Dashboard/Dashboard";
import Topics from "../pages/Topics/Topics";
import TopicLearning from "../pages/TopicLearning/TopicLearning";
import ProblemList from "../pages/ProblemList/ProblemList";
import ProblemLearning from "../pages/ProblemLearning/ProblemLearning";
import Notes from "../pages/Notes/Notes";
import Progress from "../pages/Progress/Progress";
import Profile from "../pages/Profile/Profile";
import ProfileSetup from "../pages/ProfileSetup/ProfileSetup";
import Settings from "../pages/Settings/Settings";
import Quiz from "../pages/Quiz/Quiz";
import TeachBack from "../pages/TeachBack/TeachBack";
import ArrayLearningPage from "../pages/ArrayLearning/ArrayLearningPage";
import ProblemLearningPage from "../pages/ArrayLearning/ProblemLearningPage";

import ProtectedRoute from "./ProtectedRoute";

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -14 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <Routes location={location}>
          <Route path="/" element={<Splash />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={
                                          <ProtectedRoute>
                                            <Dashboard />
                                          </ProtectedRoute>} />
          <Route path="/topics" element={
                                        <ProtectedRoute>
                                          <Topics />
                                        </ProtectedRoute>} />
          <Route path="/topic-learning/:topicId" element={
                                              <ProtectedRoute>
                                                <TopicLearning />
                                              </ProtectedRoute>} />
          <Route path="/problems" element={
                                        <ProtectedRoute>
                                          <ProblemList />
                                        </ProtectedRoute> } />
          <Route path="/problem-learning/:problemId" element={
                                        <ProtectedRoute>
                                          <ProblemLearning />
                                        </ProtectedRoute>} />
          <Route path="/notes" element={
                                      <ProtectedRoute>
                                        <Notes />
                                      </ProtectedRoute>} />
          <Route path="/progress" element={
                                      <ProtectedRoute>
                                        <Progress />
                                      </ProtectedRoute>} />
          <Route path="/profile" element={
                                      <ProtectedRoute>
                                        <Profile />
                                      </ProtectedRoute>} />
          <Route path="/profile-setup" element={<ProfileSetup />} />
          <Route path="/settings" element={
                                      <ProtectedRoute>
                                        <Settings />
                                      </ProtectedRoute>} />
          <Route path="/quiz/:topicId" element={
                                      <ProtectedRoute>
                                        <Quiz />
                                      </ProtectedRoute>} />
           <Route path="/teach-back/:topicId" element={
                                        <ProtectedRoute>
                                          <TeachBack />
                                        </ProtectedRoute>} />
          <Route path="/arrays" element={
                                       <ProtectedRoute>
                                         <ArrayLearningPage />
                                       </ProtectedRoute>} />
          <Route path="/arrays/problem/:problemSlug" element={
                                       <ProtectedRoute>
                                         <ProblemLearningPage />
                                       </ProtectedRoute>} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
};

export default AppRoutes;