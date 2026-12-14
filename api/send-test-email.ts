export default async function(req: Request): Promise<Response> {
  try {
    const { recipientEmail, templateName, customVariables } = await req.json();

    if (!recipientEmail || !templateName) {
      return Response.json({ 
        error: 'Missing required fields: recipientEmail or templateName'
      }, { status: 400 });
    }

    const sdkUrl = req.headers.get("x-sdk-url");
    if (!sdkUrl) {
      return Response.json({ 
        error: 'Configuration error'
      }, { status: 500 });
    }

    const { PlatformClient } = await import(sdkUrl);
    const platform = new PlatformClient(
      req.headers.get("x-platform-token"),
      req.headers.get("x-api-base-url")
    );

    // Send test email using the specified template
    await platform.sendEmail({
      templateName: templateName,
      recipientEmail: recipientEmail,
      recipientName: recipientEmail.split('@')[0], // Extract name from email
      customVariables: customVariables || {
        testMode: 'true',
        timestamp: new Date().toISOString()
      }
    });

    return Response.json({ 
      success: true,
      message: `Test email sent to ${recipientEmail} using template ${templateName}`
    });
  } catch (error: any) {
    console.error('Test email error:', error);
    return Response.json({ 
      error: 'Failed to send test email',
      details: error.message
    }, { status: 500 });
  }
}
