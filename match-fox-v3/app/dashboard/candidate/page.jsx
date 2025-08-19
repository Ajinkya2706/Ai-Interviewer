'use client';

import {
  PlusCircle,
  BarChart3,
  ClipboardList,
  Trophy,
  BookOpenCheck,
  TrendingUp,
  Users,
  Calendar,
} from 'lucide-react';
import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';

import InterviewList from '../_components/InterviewList';
import fetchAllInterviews from '@/app/service/interview/fetchAllInterviews';
import fetchAllReports from '@/app/service/report/fetchAllReports';
import LoadingOverlay from '@/components/LoadingOverlay';
import CompanyLogo from '../report/_components/CompanyLogo';

const metricIcons = {
  'bar-chart-3': BarChart3,
  'clipboard-list': ClipboardList,
  'trophy': Trophy,
  'book-open-check': BookOpenCheck,
};

export default function Dashboard() {
  const [totalInterviews, setTotalInterviews] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [reports, setReports] = useState([]);
  const [topScoreReports, setTopScoreReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const getData = async () => {
      setLoading(true);

      try {
        const [interviewRes, reportRes] = await Promise.all([
          fetchAllInterviews(),
          fetchAllReports(),
        ]);

        // Interviews
        if (!interviewRes?.state) {
          toast.error('Failed to fetch interviews');
        } else if (isMounted) {
          setTotalInterviews(interviewRes.data || []);
          const completedInterviews = interviewRes.data.filter(i => i.status === 'completed');
          setCompleted(completedInterviews);
          setInterviews(interviewRes.data.slice(0, 3));
        }

        // Reports
        if (!reportRes?.state) {
          toast.error('Failed to fetch reports');
        } else if (isMounted) {
          console.log(reportRes.data);
          setReports(reportRes.data || []);

          // To get Top score reports
          setTopScoreReports(reportRes?.data.sort(SortScores).slice(0,3))
        }
      } catch (err) {
        console.error('Dashboard fetch error:', err);
        toast.error('Something went wrong while loading dashboard.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    getData();

    return () => {
      isMounted = false;
    };
  }, []);

  const averageScore = useMemo(() => {
    if (reports.length === 0) return 'N/A';
    const scores = reports
      .map((r) => parseInt(r.score))
      .filter((s) => !isNaN(s));
    if (scores.length === 0) return 'N/A';
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    return `${Math.round(avg)}%`;
  }, [reports]);

  const highScore = useMemo(() => {
    if (reports.length === 0) return 'N/A';
    const scores = reports
      .map((r) => parseInt(r.score))
      .filter((s) => !isNaN(s));
    if (scores.length === 0) return 'N/A';
    return `${Math.max(...scores)}%`;
  }, [reports]);

  const SortScores = (a, b) =>{
    return a - b;
  }

  const performanceMetrics = [
    {
      title: 'Average Score',
      value: averageScore,
      icon: 'bar-chart-3',
      gradient: 'from-blue-500 to-cyan-500',
      bgGradient: 'from-blue-50 to-cyan-50',
    },
    {
      title: 'Total Interviews',
      value: `${totalInterviews.length}`,
      icon: 'clipboard-list',
      gradient: 'from-purple-500 to-pink-500',
      bgGradient: 'from-purple-50 to-pink-50',
    },
    {
      title: 'High Score',
      value: highScore,
      icon: 'trophy',
      gradient: 'from-yellow-500 to-orange-500',
      bgGradient: 'from-yellow-50 to-orange-50',
    },
    {
      title: 'Completed Interviews',
      value: `${completed.length}`,
      icon: 'book-open-check',
      gradient: 'from-green-500 to-emerald-500',
      bgGradient: 'from-green-50 to-emerald-50',
    },
  ];

  if (loading) {
    return <LoadingOverlay text="Loading your dashboard..." />;
  }

  return (
    <div className="min-h-screen bg-[var(--background)] p-6 space-y-8 mt-16 lg:mt-0 md:mt-0 transition-colors">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">Welcome back!</h1>
          <p className="text-gray-600 dark:text-gray-300">Here's what's happening with your interviews today.</p>
        </div>

        {/* Top Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Create Interview Card */}
          <div className="lg:col-span-1">
            <div className="card p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 bg-gradient-to-br from-indigo-600 to-purple-700">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white/20 rounded-xl">
                  <PlusCircle size={24} className="text-white" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{totalInterviews.length}</div>
                  <div className="text-indigo-200 text-sm">Total Created</div>
                </div>
              </div>
              <h2 className="text-xl font-semibold mb-2">Create New Interview</h2>
              <p className="text-indigo-200 text-sm mb-6">
                Start a new interview session tailored to your job test.
              </p>
              <Link
                href="/dashboard/interview/create"
                className="inline-flex items-center gap-2 px-6 py-3 btn-accent rounded-xl font-medium"
              >
                <PlusCircle size={18} />
                Create New Interview
              </Link>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-2 gap-4">
              {performanceMetrics.map((metric, i) => {
                const Icon = metricIcons[metric.icon];
                return (
                  <div
                    key={i}
                    className="card p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-[var(--card-border)]"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-xl bg-gradient-to-r ${metric.bgGradient}`}> 
                        <Icon className={`w-6 h-6 bg-gradient-to-r ${metric.gradient} bg-clip-text text-transparent`} />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-[var(--foreground)]">{metric.value}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-300">{metric.title}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp size={16} className="text-green-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-300">Performance metric</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Interviews */}
          <div className="card overflow-hidden">
            <div className="p-6 border-b border-[var(--card-border)]">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">Recent Interviews</h3>
                <Link 
                  href="/dashboard/interview/list"
                  className="text-[var(--accent)] hover:text-[var(--accent-hover)] text-sm font-medium"
                >
                  View all
                </Link>
              </div>
            </div>
            <div className="p-6">
              {interviews.length > 0 ? (
                <InterviewList interviews={interviews} />
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ClipboardList size={24} className="text-gray-400" />
                  </div>
                  <h3 className="text-gray-700 dark:text-gray-200 font-medium mb-2">No interviews found</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    Create your first interview to get started!
                  </p>
                  <Link
                    href="/dashboard/interview/create"
                    className="inline-flex items-center gap-2 px-4 py-2 btn-accent rounded-lg"
                  >
                    <PlusCircle size={16} />
                    Create Interview
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Top Reports */}
          <div className="card overflow-hidden">
            <div className="p-6 border-b border-[var(--card-border)]">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">Top Score Interviews</h3>
                <div className="flex items-center gap-2">
                  <Trophy size={20} className="text-yellow-500" />
                  <span className="text-sm text-gray-500 dark:text-gray-300">Best performers</span>
                </div>
              </div>
            </div>
            <div className="p-6">
              {topScoreReports && topScoreReports.length > 0 ? (
                <div className="space-y-4">
                  {topScoreReports.map((report, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 border border-[var(--card-border)] rounded-xl hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                          #{index + 1}
                        </div>
                      </div>
                      <CompanyLogo
                        logo={report?.interview_attempts?.interviews?.company_logo}
                        company={report?.interview_attempts?.interviews?.company}
                        width="w-10"
                        height="h-10"
                      />
                      <div className="flex-1 min-w-0">
                        <Link href={`/dashboard/interview/${report?.interview_id}`}>
                          <h4 className="text-sm font-semibold text-[var(--foreground)] hover:text-[var(--accent)] transition-colors truncate">
                            {report?.interview_attempts?.interviews?.interview_name}
                          </h4>
                        </Link>
                        <p className="text-xs text-gray-500 dark:text-gray-300 truncate">
                          {report?.interview_attempts?.interviews?.company}
                        </p>
                      </div>
                      <div className="flex-shrink-0 text-right">
                        <div className="flex items-center gap-2 mb-1">
                          {report?.recommendation ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full text-xs font-medium">
                              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                              Recommended
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-full text-xs font-medium">
                              <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                              Not Recommended
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-bold text-[var(--foreground)]">
                          {report?.score}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Trophy size={24} className="text-gray-400" />
                  </div>
                  <h3 className="text-gray-700 dark:text-gray-200 font-medium mb-2">No reports yet</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Complete some interviews to see your top scores here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
