// Edge function to send track status notification emails
import { connect } from "npm:@tursodatabase/serverless@^0.1.0";

export default async function(req: Request): Promise<Response> {
  try {
    const body = await req.json();
    const { trackTitle, status, artistEmail, artistName, catalogId, rejectionReason, type } = body;

    if (!artistEmail || !trackTitle) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    let subject = '';
    let emailBody = '';

    if (type === 'track_submitted') {
      subject = `🎵 New Track Submitted - "${trackTitle}"`;
      emailBody = `
Dear ${artistName || 'Artist'},

Great news! Your new track has been submitted to Royal Banjara Studio.

📀 TRACK DETAILS
━━━━━━━━━━━━━━━━
Track: ${trackTitle}
Catalog ID: ${catalogId || 'Auto-Generated'}
Submitted: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}

📋 NEXT STEPS
━━━━━━━━━━━━━━━━
1. Your track is now under review
2. We'll verify audio quality and metadata
3. You'll receive approval notification soon

⏱️  Estimated review time: 24-48 hours

You can track your submission status in your artist dashboard.

Thank you for choosing Royal Banjara Studio! 🎉

— 
Royal Banjara Studio Team
rbstudiosmusic@proton.me
https://rbstudiosmusic.kliv.site
      `;
    } else if (type === 'track_approved') {
      subject = `✅ Track Approved! Your track "${trackTitle}" is now LIVE`;
      emailBody = `
Dear ${artistName || 'Artist'},

Congratulations! 🎉 Your track has been approved and is now LIVE!

📀 TRACK DETAILS
━━━━━━━━━━━━━━━━
Track: ${trackTitle}
Catalog ID: ${catalogId}
Status: LIVE ✅
Approved: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}

🎵 WHAT'S NEXT?
━━━━━━━━━━━━━━━━
• Your track is now distributed to all platforms
• Monitor your streaming stats in the dashboard
• Royalties will be calculated monthly

📊 DASHBOARD
https://rbstudiosmusic.kliv.site/dashboard/releases

Thank you for your amazing music! 🎶

— 
Royal Banjara Studio Team
rbstudiosmusic@proton.me
https://rbstudiosmusic.kliv.site
      `;
    } else if (type === 'track_rejected') {
      subject = `❌ Track Review Update - "${trackTitle}"`;
      emailBody = `
Dear ${artistName || 'Artist'},

We've completed the review of your submitted track.

📀 TRACK DETAILS
━━━━━━━━━━━━━━━━
Track: ${trackTitle}
Catalog ID: ${catalogId}
Status: REJECTED ❌
Reviewed: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}

📝 REASON
━━━━━━━━━━━━━━━━
${rejectionReason || 'Issues found with audio quality or metadata. Please review submission guidelines.'}

🔄 RESUBMISSION
━━━━━━━━━━━━━━━━
You can resubmit after making the necessary corrections:
1. Fix the issues mentioned above
2. Ensure proper audio quality (320kbps+)
3. Update metadata if needed
4. Submit through your dashboard

📋 GUIDELINES
https://rbstudiosmusic.kliv.site/dashboard/song-uploading-guidelines

Don't give up - we'd love to feature your music! 💪

— 
Royal Banjara Studio Team
rbstudiosmusic@proton.me
https://rbstudiosmusic.kliv.site
      `;
    }

    // Send email using platform email API
    const emailPayload = {
      to: [artistEmail, 'rbstudiosmusic@proton.me'], // Send to both artist and admin
      subject: subject,
      text: emailBody,
    };

    // Call platform email API
    const emailResponse = await fetch('/.functions/email', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-platform-token': req.headers.get('x-platform-token') || ''
      },
      body: JSON.stringify(emailPayload),
    });

    if (!emailResponse.ok) {
      console.error('Failed to send email:', await emailResponse.text());
    }

    return Response.json({ 
      success: true, 
      message: 'Email sent successfully',
      sentTo: [artistEmail, 'rbstudiosmusic@proton.me']
    });
  } catch (error) {
    console.error('Error sending notification:', error);
    return Response.json({ 
      error: 'Failed to send notification',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
