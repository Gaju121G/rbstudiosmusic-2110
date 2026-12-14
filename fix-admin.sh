#!/bin/bash
# Fix AdminDashboard state declarations

# Add the missing state declarations after line 112 (showReplyDialog)
sed -i '112a\  const [showRejectDialog, setShowRejectDialog] = useState(false);' /app/src/pages/AdminDashboard.tsx

# Show the result
sed -n '110,117p' /app/src/pages/AdminDashboard.tsx
