# Admin Dashboard - Delete All Options Guide

## Overview
The Admin Dashboard includes enhanced delete functionality with multiple options for managing data. All delete operations are secure with confirmation dialogs.

## Access Delete Options
1. Navigate to Admin Dashboard
2. Click on "Delete Options" in the Quick Actions or select "delete-all" from the sidebar
3. You will see 16 delete options displayed in a grid

## Available Delete Options

### 1. All Tracks (DELETE ALL TRACKS)
- **Danger Level**: Critical
- **Deletes**: All music tracks from the platform
- **Confirmation Text**: DELETE ALL TRACKS

### 2. Pending Tracks (DELETE PENDING)
- **Danger Level**: Medium
- **Deletes**: Only tracks with "pending" status
- **Confirmation Text**: DELETE PENDING

### 3. Rejected Tracks (DELETE REJECTED)
- **Danger Level**: Low
- **Deletes**: Only tracks with "rejected" status
- **Confirmation Text**: DELETE REJECTED

### 4. All Videos (DELETE VIDEOS)
- **Danger Level**: Critical
- **Deletes**: All video content from video_distributions table
- **Confirmation Text**: DELETE VIDEOS

### 5. All User Profiles (DELETE USERS)
- **Danger Level**: Critical
- **Deletes**: All user profile records
- **Confirmation Text**: DELETE USERS

### 6. Web Series (DELETE SERIES)
- **Danger Level**: High
- **Deletes**: All web series content
- **Confirmation Text**: DELETE SERIES

### 7. Films (DELETE FILMS)
- **Danger Level**: High
- **Deletes**: All film distribution data
- **Confirmation Text**: DELETE FILMS

### 8. Streaming Data (DELETE STREAMS)
- **Danger Level**: High
- **Deletes**: All streaming analytics data
- **Confirmation Text**: DELETE STREAMS

### 9. Notifications (DELETE NOTIFS)
- **Danger Level**: Low
- **Deletes**: All admin notifications
- **Confirmation Text**: DELETE NOTIFS

### 10. Support Tickets (DELETE TICKETS)
- **Danger Level**: Medium
- **Deletes**: All support tickets
- **Confirmation Text**: DELETE TICKETS

### 11. Withdrawals (DELETE WITHDRAWS)
- **Danger Level**: High
- **Deletes**: All withdrawal history
- **Confirmation Text**: DELETE WITHDRAWS

### 12. Copyright Claims (DELETE CLAIMS)
- **Danger Level**: Medium
- **Deletes**: All copyright claims
- **Confirmation Text**: DELETE CLAIMS

### 13. Takedown Requests (DELETE TAKEDOWNS)
- **Danger Level**: Medium
- **Deletes**: All takedown requests
- **Confirmation Text**: DELETE TAKEDOWNS

### 14. KYC Requests (DELETE KYC)
- **Danger Level**: Medium
- **Deletes**: All KYC submissions
- **Confirmation Text**: DELETE KYC

### 15. Artist Requests (DELETE REQUESTS)
- **Danger Level**: Low
- **Deletes**: All artist requests
- **Confirmation Text**: DELETE REQUESTS

### 16. All Media Uploads (DELETE ALL MEDIA)
- **Danger Level**: Critical
- **Deletes**: Tracks + Videos + Films
- **Confirmation Text**: DELETE ALL MEDIA

## How to Delete

### Step 1: Click on Delete Option
- Click on any delete card to open the confirmation dialog

### Step 2: Review Warning
- Check the danger level badge
- See the count of items that will be deleted

### Step 3: Type Confirmation
- Type the exact confirmation text shown (case-sensitive)
- Example: "DELETE ALL TRACKS" or "DELETE PENDING"

### Step 4: Check the Checkbox
- Check "I understand this action cannot be undone"

### Step 5: Confirm Delete
- Click the "Confirm Delete" button
- Watch the progress bar as items are deleted
- See success animation when complete

## Features

### Progress Tracking
- Real-time progress bar shows deletion progress
- Counter shows how many items have been deleted
- Percentage indicator updates during deletion

### Safety Features
- Type-to-confirm prevents accidental deletions
- Checkbox ensures you understand the risk
- Danger level badges indicate severity
- Warning messages remind you of permanence

### Visual Feedback
- Animated cards with hover effects
- Color-coded danger levels
- Success animation when complete
- Toast notifications for results

### Data Refresh
- Automatic refresh after successful deletion
- Updated stats show new counts
- All data reloaded from database

## Important Notes

⚠️ **WARNING**: All delete operations are PERMANENT and CANNOT be undone

- Make sure you have backups before deleting
- Use pending/rejected delete options first for safer cleanup
- The system shows how many items will be deleted before confirming
- Check the count to ensure you're deleting the right amount

## Troubleshooting

### Delete button is disabled
- Make sure you typed the confirmation text exactly (case-sensitive)
- Check the "I understand this action cannot be undone" checkbox
- Ensure text matches exactly including spaces

### Delete not working
- Check browser console for errors
- Refresh the page and try again
- Ensure you have admin access
- Check your internet connection

### Items not being deleted
- Some tables might be empty (count will show 0)
- Check if the table exists in the database
- Ensure you have proper database permissions

## Technical Details

### Database Tables
The delete functionality works with these tables:
- tracks
- video_distributions
- webseries_distributions
- film_distributions
- user_profiles
- streaming_data
- admin_notifications
- support_tickets
- withdrawals
- copyright_claims
- takedowns (takedown_requests)
- kyc_requests
- artist_requests

### Delete Process
1. Query table to get all items (with optional filter)
2. Loop through each item
3. Delete by _row_id using db.delete()
4. Update progress bar
5. Show success when complete

### Error Handling
- Individual item failures don't stop the process
- Failed deletions are logged to console
- Final count shows successful deletions
- Toast notification shows result

## Best Practices

1. **Start with low-risk deletes**: Use pending/rejected delete options first
2. **Check counts**: Verify the count matches your expectation
3. **Test with small batches**: Delete smaller amounts first
4. **Keep backups**: Always have database backups
5. **Monitor progress**: Watch the progress bar during deletion
6. **Verify results**: Check that deletion was successful

## Support

If you encounter issues:
1. Check browser console for error messages
2. Refresh the page and try again
3. Contact support with error details
4. Check database connection
