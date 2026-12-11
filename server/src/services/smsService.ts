import twilio from 'twilio';

const {
    TWILIO_ACCOUNT_SID,
    TWILIO_AUTH_TOKEN,
    TWILIO_PHONE_NUMBER,
    TWILIO_TEMPLATE,
} = process.env;

const client =
    TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN
        ? twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
        : null;

export async function sendSms(to: string, body: string) {
    if (!client || !TWILIO_PHONE_NUMBER) {
        return;
    }
    try {
        await client.messages.create({
            to,
            from: TWILIO_PHONE_NUMBER,
            body: TWILIO_TEMPLATE || body,
        });
    } catch (err) {
        console.error(`Text to ${to} failed:`, err);
    }
}
