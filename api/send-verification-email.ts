export default async function(req: Request): Promise<Response> {
  try {
    const body = await req.json();
    const { email, name, accountType, verificationCode } = body;

    console.log('Verification email request:', { email, name, accountType, hasCode: !!verificationCode });

    if (!email || !verificationCode) {
      console.error('Missing required fields');
      return Response.json({ error: 'Email and verification code are required' }, { status: 400 });
    }

    // Validate SDK URL
    const sdkUrl = req.headers.get("x-sdk-url");
    if (!sdkUrl) {
      console.error('No SDK URL available');
      return Response.json({ error: 'Invalid request configuration' }, { status: 400 });
    }

    // Import platform SDK
    const { PlatformClient } = await import(sdkUrl);
    const platform = new PlatformClient(
      req.headers.get("x-platform-token"),
      req.headers.get("x-api-base-url")
    );

    // Build verification portal link
    const verificationLink = 'https://rbstudiosmusic.kliv.site/verify-artist';

    // Send email using template
    const result = await platform.sendEmail({
      templateName: 'artist_verification_email',
      recipientEmail: email,
      recipientName: name || 'User',
      customVariables: {
        name: name || 'User',
        email: email,
        accountType: accountType === 'label' ? 'Record Label' : 'Artist',
        verificationCode: verificationCode,
        verificationLink: verificationLink
      }
    });

    console.log('Email sent successfully to:', email, 'Result:', result);
    
    return Response.json({ 
      success: true, 
      message: 'Verification email sent successfully',
      verificationLink: verificationLink
    }, { status: 200 });

  } catch (error) {
    console.error('Email sending error:', error);
    return Response.json({ 
      error: 'Failed to send email', 
      details: String(error),
      success: false 
    }, { status: 500 });
  }
}
