import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import supabase from '@/lib/supabase/client';
import { ratelimit } from '@/lib/ratelimiter/rateLimiter';

export async function GET(req) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'anonymous';

    const { success } = await ratelimit.limit(ip);
    if (!success) {
      return NextResponse.json({ state: false, error: 'Rate limit exceeded' }, { status: 429 });
    }

    const user = await currentUser();
    const userId = user?.id;
    
    if (!userId) {
      return NextResponse.json({ state: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Ensure user exists in Supabase users table
    const { data: userRecord, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    if (userError || !userRecord) {
      return NextResponse.json({ state: false, error: 'User not found in database' }, { status: 403 });
    }

    // Fetch interview_attempts for this user with all required fields
    const { data: attempts, error: attemptsError } = await supabase
      .from('interview_attempts')
      .select(
        `
        id,
        started_at,
        completed_at,
        status,
        interview_id,
        user_id,
        interview_attempt,
        chat_conversation,
        interviews (
          id,
          title,
          interview_name,
          company,
          company_logo,
          position,
          location,
          interview_style,
          job_description,
          interview_link,
          expiry_date,
          interview_time,
          description,
          difficulty,
          duration,
          status,
          interview_type,
          created_at
        )
        `
      )
      .eq('user_id', userId);

    if (attemptsError) {
      console.error('Attempts error:', attemptsError);
      return NextResponse.json({ state: false, error: 'Failed to fetch attempts' }, { status: 500 });
    }

    const attemptIds = attempts?.map((a) => a.id) || [];
    
    if (attemptIds.length === 0) {
      return NextResponse.json({ state: true, data: [], message: 'No reports found' });
    }

    // Fetch reports with all available columns
    const { data: reports, error: reportsError } = await supabase
      .from('reports')
      .select('id, recommendations, overall_score, report_data, score, recommendation, report, duration, created_at, interview_attempt_id')
      .in('interview_attempt_id', attemptIds);

    if (reportsError) {
      console.error('Reports error:', reportsError);
      return NextResponse.json({ state: false, error: 'Failed to fetch reports' }, { status: 500 });
    }

    // Join reports with their corresponding attempts and provide fallback data
    const enrichedReports = (reports || []).map((report) => {
      const attempt = attempts?.find((a) => a.id === report.interview_attempt_id);
      const interview = attempt?.interviews;
      
      // Extract score from report data if it exists in final_verdict
      let extractedScore = report.score || report.overall_score || 0;
      let extractedRecommendation = report.recommendation || report.recommendations || '';
      let reportData = report.report || report.report_data || {};
      
      // If report_data contains final_verdict, extract score from there
      if (reportData && typeof reportData === 'object' && reportData.final_verdict) {
        extractedScore = reportData.final_verdict.score || extractedScore;
        extractedRecommendation = reportData.final_verdict.recommendation || extractedRecommendation;
      }
      
      const enrichedReport = {
        ...report,
        // Use extracted values or fallback to database columns
        score: parseInt(extractedScore) || 0,
        recommendation: extractedRecommendation,
        report: reportData,
        interview_attempt: attempt ? {
          ...attempt,
          interviews: interview ? {
            ...interview,
            // Use new columns if available, provide fallbacks for missing ones
            interview_name: interview.interview_name || interview.title || 'Interview',
            company: interview.company || 'Company',
            company_logo: interview.company_logo || null,
            position: interview.position || 'Position',
            location: interview.location || 'Location',
            interview_style: interview.interview_style || interview.interview_type || 'Technical',
            job_description: interview.job_description || interview.description || '',
            interview_link: interview.interview_link || null,
            expiry_date: interview.expiry_date || null,
            interview_time: interview.interview_time || interview.duration || 30
          } : null
        } : null,
      };
      
      console.log('Enriched report:', {
        id: enrichedReport.id,
        score: enrichedReport.score,
        recommendation: enrichedReport.recommendation,
        hasReportData: !!enrichedReport.report,
        hasInterviewAttempt: !!enrichedReport.interview_attempt
      });
      
      return enrichedReport;
    });

    return NextResponse.json({ 
      state: true, 
      data: enrichedReports, 
      message: 'Success' 
    }, { status: 200 });
    
  } catch (err) {
    console.error('Unexpected error:', err);
    return NextResponse.json({ 
      state: false, 
      error: 'Internal Server Error',
      details: err.message 
    }, { status: 500 });
  }
}
