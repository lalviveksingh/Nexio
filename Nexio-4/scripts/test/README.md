# Enquiry pipeline test harness (local only)

Runs the real production build against two local mock mail services: nothing leaves your machine.

```bash
npm run build
W=$(mktemp -d); echo ok > $W/resend_mode.txt
python scripts/test/fake_smtp.py 2525 $W/mail.txt &                       # SMTP sink
python scripts/test/mock_resend.py 2626 $W/resend.jsonl $W/resend_mode.txt &  # Resend API mock
SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_SECURE=false SMTP_USER=test SMTP_PASS=test npx next start -p 3014 &
RESEND_API_KEY=re_test_mock RESEND_API_BASE=http://127.0.0.1:2626 NEXIO_FROM_EMAIL="NEXIO Website <enquiries@example.test>" npx next start -p 3015 &
node scripts/test/e2e.mjs $W
```

`RESEND_API_BASE` exists only for this mock; never set it in production.
