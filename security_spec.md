# Security Specification for SEVA BONUS 777

This specification outlines the data invariants, threat model, and specific test payloads ("Dirty Dozen") designed to test our Zero-Trust Firestore Security Rules.

## 1. Data Invariants

1. **Settings Integrity**:
   - `settings/global` must contain valid brand info, colors, support info, and a valid font.
   - `settings/toggles` must only contain boolean flags.
   - `settings/superadmin` must have valid administrator credentials. Once registered (`isRegistered: true`), the credentials cannot be modified or re-created by unauthenticated third parties without knowing the prior configuration or we restrict writing to preserve registration integrity.

2. **Game Directory (CMS)**:
   - A game document cannot be created with negative metrics (reviewsCount, clicksCount, downloadsCount >= 0).
   - Rating must be between 0 and 5.
   - All critical URL fields (apkUrl, referralUrl) must be non-empty strings.

3. **Promo Banners & Ads**:
   - `order` must be an integer >= 0.
   - Banner must specify a valid position ("Hero", "Homepage", etc.).

4. **Analytics & Traffic**:
   - `VisitorRecord` must have a valid browser, device type ("Mobile" | "Tablet" | "Desktop"), and non-empty timestamp.
   - `AnalyticEvent` must have a valid type matching the allowed types enum.

5. **Screenshots & Verification**:
   - `ScreenshotTask` must start with `status: "Pending"` on creation.
   - Status transitions must follow a strict flow. Only authorized administrators should be able to transition to "Approved", "Rejected", or "Paid".

---

## 2. The "Dirty Dozen" Payloads (Malicious Attacks)

### Attack 1: Super Admin Hijacking / Re-registration
Attempting to overwrite `settings/superadmin` with a new password and email once already configured.
```json
{
  "id": "admin_hijacked",
  "adminName": "Hacker",
  "email": "hacker@evil.com",
  "password": "pwned",
  "passwordHash": "pwned",
  "isRegistered": true,
  "createdAt": "2026-07-03T00:00:00.000Z"
}
```

### Attack 2: Settings Tampering / Denial of Service
Injecting non-boolean values or breaking structural limits in `settings/toggles`.
```json
{
  "advertisements": "not-a-boolean-value",
  "apkDownload": 99999
}
```

### Attack 3: Game Rating Spoofing (Value Poisoning)
Adding a game with an absurdly high rating or negative click count.
```json
{
  "id": "game_1",
  "name": "Evil Casino",
  "category": "Rummy",
  "rating": 99.5,
  "clicksCount": -100
}
```

### Attack 4: Banner Position Poisoning
Creating a promo banner with an unsupported position.
```json
{
  "id": "banner_evil",
  "title": "Malicious Promo",
  "position": "InvisibleBackdoorPosition"
}
```

### Attack 5: Screenshot Task Initial State Bypass
Submitting a screenshot task pre-marked as "Paid" to trick the payout system.
```json
{
  "id": "task_evil",
  "appId": "rummy_1",
  "screenshotUrl": "data:image/png;base64,...",
  "status": "Paid",
  "userId": "user_123"
}
```

### Attack 6: Resource Exhaustion ID Poisoning
Injecting a giant ID (100KB) to perform a Denial of Wallet attack.
```json
{
  "id": "visitor_VERY_LONG_STRING_REPEATED_TEN_THOUSAND_TIMES..."
}
```

### Attack 7: Negative Winner Reward Scam
Creating a winner entry with an injection payload or extreme amounts.
```json
{
  "id": "winner_evil",
  "username": "dilsh***",
  "amount": "-₹10,000,000"
}
```

### Attack 8: Admin Log Spoofing
Allowing arbitrary clients to write logs pretending to be the Super Admin.
```json
{
  "id": "log_fake",
  "adminEmail": "admin@sevabonus777.com",
  "action": "Deleted All Records",
  "operator": "SuperAdmin"
}
```

### Attack 9: Visitor Record Device Spoofing
Injecting invalid device types.
```json
{
  "id": "visitor_evil",
  "device": "SmartFridge"
}
```

### Attack 10: State Shortcut in Screenshot Approval
Updating a screenshot task's status from Pending to Paid without going through intermediate steps, or attempting to write as non-admin.
```json
{
  "status": "Paid"
}
```

### Attack 11: Bulk Deletion of Banners
Attempting to wipe collections.
```json
{
  "operation": "delete_all"
}
```

### Attack 12: Analytic Event Type Poisoning
Writing fake analytics with arbitrary action types to distort performance tracking.
```json
{
  "id": "evt_fake",
  "type": "malicious_click_hijack"
}
```

---

## 3. The Test Runner Configuration

We define standard tests within `/src/firestore.rules.test.ts` to execute locally against the Firebase emulator, ensuring all 12 attack vectors yield `PERMISSION_DENIED`.
