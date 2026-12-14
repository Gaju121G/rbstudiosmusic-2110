export default async function(req: Request): Promise<Response> {
  try {
    const config = await req.json();
    
    // Test connection by sending a test email
    const sdkUrl = req.headers.get("x-sdk-url");
    const { PlatformClient } = await import(sdkUrl);
    const platform = new PlatformClient(
      req.headers.get("x-platform-token"),
      req.headers.get("x-api-base-url")
    );

    // Send test email to the configured from address
    await platform.sendEmail({
      templateName: 'admin_notification',
      recipientEmail: config.fromEmail || config.username,
      recipientName: 'Admin',
      customVariables: {
        subject: '✅ SMTP Test Successful!',
        message: 'Your SMTP configuration is working correctly. You can now send unlimited emails.',
        messageHtml: '<p>Your SMTP configuration is working correctly.</p><p>You can now send unlimited emails to artists and labels.</p>',
        artistName: 'Admin',
        userName: 'Admin',
        firstName: 'Admin',
        name: 'Admin'
      }
    });

    return Response.json({
      success: true,
      message: 'Test email sent successfully!'
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return Response.json({
      success: false,
      error: errorMessage
    }, { status: 500 });
  }
}
