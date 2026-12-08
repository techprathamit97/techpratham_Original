import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '@/lib/sendEmail';

// Where quiz feedback should be delivered. Falls back to the admin email.
const FEEDBACK_RECIPIENT =
  process.env.QUIZ_FEEDBACK_EMAIL ||
  process.env.ADMIN_EMAIL ||
  'techprathamit@gmail.com';

interface FeedbackRatings {
  overall?: number;
  relevance?: number;
  difficulty?: number;
  improvement?: number;
}

// Escape user-supplied text before embedding it in the HTML email body.
function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function ratingLabel(value?: number): string {
  if (!value || value < 1) return 'Not rated';
  return `${value} / 5`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      quizTitle,
      quizCategory,
      attemptId,
      userName,
      userEmail,
      ratings = {},
      suggestions,
    }: {
      quizTitle?: string;
      quizCategory?: string;
      attemptId?: string;
      userName?: string;
      userEmail?: string;
      ratings?: FeedbackRatings;
      suggestions?: string;
    } = body;

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.error('SMTP credentials not configured for quiz feedback');
      return NextResponse.json(
        { success: false, error: 'Email service is not configured.' },
        { status: 500 }
      );
    }

    const safeTitle = escapeHtml(quizTitle || 'Quiz');
    const improvementLabel = `Improvement in ${safeTitle} understanding`;

    const rows: Array<[string, string]> = [
      ['Overall quiz rating', ratingLabel(ratings.overall)],
      ['Question relevance', ratingLabel(ratings.relevance)],
      ['Quiz difficulty', ratingLabel(ratings.difficulty)],
      [improvementLabel, ratingLabel(ratings.improvement)],
    ];

    const ratingRowsHtml = rows
      .map(
        ([label, value]) => `
          <tr>
            <td style="padding:10px 14px;border:1px solid #e0e0e0;color:#333;">${label}</td>
            <td style="padding:10px 14px;border:1px solid #e0e0e0;color:#111;font-weight:bold;text-align:center;">${escapeHtml(
              value
            )}</td>
          </tr>`
      )
      .join('');

    const suggestionsHtml = suggestions && String(suggestions).trim()
      ? `<p style="white-space:pre-wrap;margin:0;">${escapeHtml(suggestions)}</p>`
      : '<p style="margin:0;color:#888;">No suggestions provided.</p>';

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <body style="font-family:Arial,sans-serif;line-height:1.6;color:#333;max-width:640px;margin:0 auto;padding:20px;">
          <div style="background:linear-gradient(135deg,#C6151D 0%,#600A0E 100%);color:#fff;padding:24px;border-radius:8px 8px 0 0;text-align:center;">
            <h1 style="margin:0;font-size:22px;">New Quiz Feedback</h1>
          </div>
          <div style="background:#f9f9f9;padding:24px;border:1px solid #e0e0e0;border-radius:0 0 8px 8px;">
            <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
              <tr>
                <td style="padding:8px 14px;color:#666;">Quiz</td>
                <td style="padding:8px 14px;color:#111;font-weight:bold;">${safeTitle}</td>
              </tr>
              <tr>
                <td style="padding:8px 14px;color:#666;">Category</td>
                <td style="padding:8px 14px;color:#111;">${escapeHtml(quizCategory || '-')}</td>
              </tr>
              <tr>
                <td style="padding:8px 14px;color:#666;">Submitted by</td>
                <td style="padding:8px 14px;color:#111;">${escapeHtml(userName || 'Unknown')}</td>
              </tr>
              <tr>
                <td style="padding:8px 14px;color:#666;">Email</td>
                <td style="padding:8px 14px;color:#111;">${escapeHtml(userEmail || '-')}</td>
              </tr>
              ${
                attemptId
                  ? `<tr><td style="padding:8px 14px;color:#666;">Attempt ID</td><td style="padding:8px 14px;color:#111;">${escapeHtml(
                      attemptId
                    )}</td></tr>`
                  : ''
              }
            </table>

            <h3 style="margin:0 0 10px;color:#600A0E;">Ratings</h3>
            <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
              ${ratingRowsHtml}
            </table>

            <h3 style="margin:0 0 10px;color:#600A0E;">Suggestions for improvement</h3>
            <div style="background:#fff;border:1px solid #e0e0e0;border-radius:6px;padding:14px;">
              ${suggestionsHtml}
            </div>

            <p style="margin-top:24px;font-size:12px;color:#999;text-align:center;">
              Sent automatically from the TechPratham quiz platform.
            </p>
          </div>
        </body>
      </html>
    `;

    await sendEmail({
      to: FEEDBACK_RECIPIENT,
      subject: `Quiz Feedback: ${quizTitle || 'Quiz'}${userName ? ` — ${userName}` : ''}`,
      html: emailHtml,
    });

    return NextResponse.json({ success: true, message: 'Feedback sent' });
  } catch (error: any) {
    console.error('Quiz feedback email error:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to send feedback' },
      { status: 500 }
    );
  }
}
