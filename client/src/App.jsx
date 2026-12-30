import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout'
import LandingPage from './pages/LandingPage'
import NotFoundPage from './pages/NotFoundPage'
import PlaceholderPage from './pages/PlaceholderPage'

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route
            path="/login"
            element={
              <PlaceholderPage
                title="Log in"
                milestone="Milestone 3"
                description="Sign in with your Crucible username and password."
              />
            }
          />
          <Route
            path="/register"
            element={
              <PlaceholderPage
                title="Create an account"
                milestone="Milestone 3"
                description="Register for a Crucible account to submit solutions and author problems."
              />
            }
          />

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
              <PlaceholderPage
                title="Create Problem"
                milestone="Milestone 9"
                description="Author a new problem with statement, constraints, examples, and tags."
              />
            }
          />
          <Route
            path="/problems/:slug/edit"
            element={
              <PlaceholderPage
                title="Edit Problem & Test Cases"
                milestone="Milestone 9"
                description="Update unpublished problems and manage their test cases."
              />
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
              <PlaceholderPage
                title="My Problems"
                milestone="Milestone 9"
                description="View and manage all problems you have created, including drafts."
              />
            }
          />
          <Route
            path="/submissions"
            element={
              <PlaceholderPage
                title="Submission History"
                milestone="Milestone 7"
                description="Inspect past submissions with pagination, sorting, and verdict details."
              />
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
              <PlaceholderPage
                title="Admin Dashboard"
                milestone="Milestone 10"
                description="Publish or unpublish problems and inspect test cases."
              />
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}
