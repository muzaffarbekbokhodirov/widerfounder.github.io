import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LearningProvider } from './context/LearningContext';
import { SiteLayout } from './components/SiteLayout';
import { HomePage } from './pages/HomePage';
import { CoursePage, DepartmentPage, DepartmentsPage, LessonPage } from './pages/CatalogPages';
import { AboutPage, AiTutorPage, CertificatesPage, ContactPage, DashboardPage, FeedbackPage, PricingPage, VerifyCertificatePage } from './pages/GeneralPages';
import { AdminPage } from './pages/AdminPage';
import { SalesExamPage } from './pages/SalesExamPage';
import { CertificatePage } from './pages/CertificatePage';

export default function App() {
  return <AuthProvider>
    <LearningProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/departments/:slug" element={<DepartmentPage />} />
            <Route path="/courses/:id" element={<CoursePage />} />
            <Route path="/lessons/:id" element={<LessonPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/ai-tutor" element={<AiTutorPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/certificates" element={<CertificatesPage />} />
            <Route path="/exams/sales" element={<SalesExamPage />} />
            <Route path="/certificate/:id" element={<CertificatePage />} />
            <Route path="/verify/:id" element={<VerifyCertificatePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LearningProvider>
  </AuthProvider>;
}
