import { AppProvider, useApp } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';
import { UploadPage } from './pages/UploadPage';
import { StudyViewPage } from './pages/StudyViewPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { QuizPage } from './pages/QuizPage';
import { MathSolverPage } from './pages/MathSolverPage';
import { CodeExplainerPage } from './pages/CodeExplainerPage';
import { FeynmanPage } from './pages/FeynmanPage';
import { ExamModePage } from './pages/ExamModePage';
import { DashboardPage } from './pages/DashboardPage';
import { ExportPage } from './pages/ExportPage';
import { LoginPage } from './pages/LoginPage';
import { SettingsPage } from './pages/SettingsPage';
import { DocumentChatPage } from './pages/DocumentChatPage';
import { StudyPlannerPage } from './pages/StudyPlannerPage';
import { FocusTimerPage } from './pages/FocusTimerPage';
import { AssignmentsPage } from './pages/AssignmentsPage';
import { PdfAssistantPage } from './pages/PdfAssistantPage';

function AppRoutes() {
  const { currentPage } = useApp();
  if (currentPage === 'login') return <LoginPage />;
  if (currentPage === 'upload') return <UploadPage />;
  if (currentPage === 'study') return <StudyViewPage />;
  if (currentPage === 'flashcards') return <FlashcardsPage />;
  if (currentPage === 'quiz') return <QuizPage />;
  if (currentPage === 'math') return <MathSolverPage />;
  if (currentPage === 'code') return <CodeExplainerPage />;
  if (currentPage === 'feynman') return <FeynmanPage />;
  if (currentPage === 'exam') return <ExamModePage />;
  if (currentPage === 'dashboard') return <DashboardPage />;
  if (currentPage === 'export') return <ExportPage />;
  if (currentPage === 'settings') return <SettingsPage />;
  if (currentPage === 'chat') return <DocumentChatPage />;
  if (currentPage === 'planner') return <StudyPlannerPage />;
  if (currentPage === 'focus') return <FocusTimerPage />;
  if (currentPage === 'assignments') return <AssignmentsPage />;
  if (currentPage === 'pdf-assistant') return <PdfAssistantPage />;
  return <LandingPage />;
}

export function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}

export default App;
