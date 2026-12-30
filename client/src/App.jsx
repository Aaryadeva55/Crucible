import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { AdminRoute, AppLayout, ProtectedRoute } from './components/layout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import NotFoundPage from './pages/NotFoundPage'
import PlaceholderPage from './pages/PlaceholderPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/problems"
              element={
                <PlaceholderPage
                  title="Problems"
                  milestone="Milestone 4"
                  description="Browse published coding problems with search and difficulty filters."
                />
              }
            />
            <Route
              path="/problems/new"
              element={
                <ProtectedRoute>
                  <PlaceholderPage
                    title="Create Problem"
                    milestone="Milestone 9"
                    description="Author a new problem with statement, constraints, examples, and tags."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/problems/:slug/edit"
              element={
                <ProtectedRoute>
                  <PlaceholderPage
                    title="Edit Problem & Test Cases"
                    milestone="Milestone 9"
                    description="Update unpublished problems and manage their test cases."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/problems/:slug"
              element={
                <PlaceholderPage
                  title="Problem Workspace"
                  milestone="Milestone 5"
                  description="Split-pane problem statement and Monaco code editor."
                />
              }
            />

            <Route
              path="/my-problems"
              element={
                <ProtectedRoute>
                  <PlaceholderPage
                    title="My Problems"
                    milestone="Milestone 9"
                    description="View and manage all problems you have created, including drafts."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/submissions"
              element={
                <ProtectedRoute>
                  <PlaceholderPage
                    title="Submission History"
                    milestone="Milestone 7"
                    description="Inspect past submissions with pagination, sorting, and verdict details."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users/:username"
              element={
                <PlaceholderPage
                  title="User Profile"
                  milestone="Milestone 8"
                  description="Public profile and coding statistics."
                />
              }
            />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <PlaceholderPage
                    title="Admin Dashboard"
                    milestone="Milestone 10"
                    description="Publish or unpublish problems and inspect test cases."
                  />
                </AdminRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </AuthProvider>
  )
}
