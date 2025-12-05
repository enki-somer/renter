# FCM Service Usage Guide

The FCM Service is now scalable and supports notifications for all user roles (admin, collector, owner).

## Available Methods

### Send Notifications by Role

```typescript
// Send to all admins
await FCMService.sendNotificationToRole('admin', title, body, data);

// Send to all collectors
await FCMService.sendNotificationToRole('collector', title, body, data);

// Send to all owners
await FCMService.sendNotificationToRole('owner', title, body, data);
```

### Send Notifications to Specific Users

```typescript
// Send to a single user
await FCMService.sendNotificationToUser(userId, title, body, data);

// Send to multiple users
await FCMService.sendNotificationToUsers([userId1, userId2], title, body, data);
```

### Backward Compatibility

The original `sendNotificationToAdmins()` method still works:

```typescript
// Still works - sends to all admins
await FCMService.sendNotificationToAdmins(title, body, data);
```

## Examples

### Notify Collectors When Payment is Recorded

```typescript
import { FCMService } from './fcm.service';

// In your payment service
await FCMService.sendNotificationToRole(
  'collector',
  'Payment Recorded',
  `Payment of ${amount} recorded successfully`,
  {
    type: 'payment_recorded',
    paymentId: payment.id,
    amount: amount.toString(),
    url: `/collector/payments/${payment.id}`,
  }
);
```

### Notify Owners When Expense is Approved

```typescript
// Get owner IDs for the building
const ownerIds = await getBuildingOwners(buildingId);

// Send notification to all owners
await FCMService.sendNotificationToUsers(
  ownerIds,
  'Expense Approved',
  `Expense of ${amount} has been approved`,
  {
    type: 'expense_approved',
    expenseId: expense.id,
    buildingId: buildingId,
    url: `/owner/expenses/${expense.id}`,
  }
);
```

### Notify Specific Collector About Assignment

```typescript
await FCMService.sendNotificationToUser(
  collectorId,
  'New Building Assigned',
  `You have been assigned to ${buildingName}`,
  {
    type: 'building_assigned',
    buildingId: building.id,
    url: `/collector/buildings/${building.id}`,
  }
);
```

## Notification Payload Structure

```typescript
{
  notification: {
    title: string,      // Notification title
    body: string,       // Notification body text
    icon?: string,      // Icon URL (default: /icon-192x192.png)
  },
  data: {
    type: string,      // Event type (e.g., 'expense_pending', 'payment_recorded')
    [key: string]: string,  // Additional data fields
    url?: string,      // Deep link URL for notification click
  }
}
```

## Token Management

- Tokens are automatically registered when users login (via FCMProvider)
- Invalid tokens are automatically removed when sending fails
- Users can have multiple tokens (multiple devices)
- Tokens are cleaned up when user logs out

## Best Practices

1. **Use role-based notifications** for broadcast messages (e.g., "New expense pending")
2. **Use user-specific notifications** for personal messages (e.g., "Your payment was recorded")
3. **Include deep links** in `data.url` to navigate users to relevant pages
4. **Handle errors gracefully** - notifications shouldn't break your main flow
5. **Use meaningful notification types** in `data.type` for client-side handling






